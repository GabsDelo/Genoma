const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { createServer } = require("../backend/server");

let server;
let baseUrl;
let dataDir;

test.before(async () => {
  dataDir = await fs.mkdtemp(path.join(os.tmpdir(), "genoma-test-"));
  server = createServer({ dataDir });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  await fs.rm(dataDir, { recursive: true, force: true });
});

test("serve paginas publicas e cabecalhos de seguranca", async () => {
  const response = await fetch(baseUrl);
  assert.equal(response.status, 200);
  assert.match(await response.text(), /GENOMA/);
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.match(response.headers.get("content-security-policy"), /object-src 'none'/);
});

test("painel modular distingue recursos conectados, demonstrativos e planejados", async () => {
  const response = await fetch(baseUrl);
  const html = await response.text();
  assert.match(html, /Assistente do GENOMA/);
  assert.match(html, /A IA ainda não está conectada/);
  assert.doesNotMatch(html, /luna-dashboard-conceito\.jpeg/);
  assert.match(html, /id="apiStatus"/);
  for (const moduleId of ["matriz", "historico", "analises", "conferencia", "relatorios", "luna", "planos", "conta"]) {
    assert.match(html, new RegExp(`id="${moduleId}"`));
  }
  assert.match(html, /id="numberMatrix"/);
  assert.match(html, /id="calculatorModuleState"/);
  assert.match(html, /gate ainda não implementado/i);
  assert.match(html, /href="\/html\/app\.html"/);
  assert.match(html, /href="\/html\/ebook\.html"/);
  assert.match(html, /href="\/html\/suporte\.html"/);
});

test("nao serve dados, pdf, pastas privadas nem traversal", async () => {
  for (const url of [
    "/data/leads.json",
    "/data/support.json",
    "/private/ebook-genoma.pdf",
    "/assets/ebook-genoma.pdf",
    "/%2e%2e/backend/server.js",
    "/backend/server.js",
    "/.env"
  ]) {
    const response = await fetch(`${baseUrl}${url}`);
    assert.equal(response.status, 404, `${url} deveria ser inacessivel`);
  }
});

test("responde status e impede acesso ao ebook sem pagamento", async () => {
  const status = await fetch(`${baseUrl}/api/status`);
  assert.equal(status.status, 200);
  assert.equal((await status.json()).ok, true);

  const ebook = await fetch(`${baseUrl}/api/ebook`);
  assert.equal(ebook.status, 503);
  assert.match((await ebook.json()).message, /confirmacao real do pagamento/);
});

test("valida Content-Type, JSON, tamanho e origem", async () => {
  const wrongType = await fetch(`${baseUrl}/api/leads`, { method: "POST", body: "{}" });
  assert.equal(wrongType.status, 415);

  const invalidJson = await fetch(`${baseUrl}/api/leads`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{"
  });
  assert.equal(invalidJson.status, 400);

  const invalidOrigin = await fetch(`${baseUrl}/api/status`, { headers: { Origin: "https://malicioso.invalid" } });
  assert.equal(invalidOrigin.status, 403);
});

test("valida consentimento, email e persistencia de cadastros e suporte", async () => {
  const post = (route, data) => fetch(`${baseUrl}/api/${route}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });

  assert.equal((await post("leads", { name: "Gabriel", email: "gabriel@example.com" })).status, 400);
  assert.equal((await post("leads", { name: "Gabriel", email: "invalido", consent: true })).status, 400);
  assert.equal((await post("leads", { name: "Gabriel", email: "gabriel@example.com", consent: true })).status, 201);
  assert.equal((await post("support", { name: "Gabriel", email: "gabriel@example.com", subject: "Acesso", message: "Duvida" })).status, 201);

  const lead = JSON.parse(await fs.readFile(path.join(dataDir, "leads.json"), "utf8"));
  const support = JSON.parse(await fs.readFile(path.join(dataDir, "support.json"), "utf8"));
  assert.equal(lead.length, 1);
  assert.equal(support.length, 1);
  assert.equal(support[0].status, "open");
});

test("recusa corpo de requisicao excessivo", async () => {
  const body = JSON.stringify({ name: "A".repeat(20_000) });
  const response = await fetch(`${baseUrl}/api/mega-sena/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body
  });
  assert.equal(response.status, 413);
});
