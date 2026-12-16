const http = require("http");
const fs = require("fs");
const path = require("path");
const { generateMegaSena } = require("./mega-sena");
const { createJsonStorage } = require("./storage");

const PORT = Number(process.env.PORT || 3000);
const ROOT = path.join(__dirname, "..");
const PUBLIC_DIR = path.join(ROOT, "public");
const DATA_DIR = path.join(ROOT, "data");
const MAX_BODY_BYTES = 16 * 1024;
const RATE_WINDOW_MS = 60_000;
const RATE_LIMITS = new Map();
const ALLOWED_ORIGINS = new Set(
  (process.env.CORS_ORIGINS || "").split(",").map((origin) => origin.trim()).filter(Boolean)
);

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon"
};

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function applySecurityHeaders(res) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader("Content-Security-Policy", "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; frame-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'");
}

function isAllowedOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;

  try {
    const parsed = new URL(origin);
    const protocol = req.headers["x-forwarded-proto"]?.split(",")[0]?.trim() || "http";
    const ownOrigin = `${protocol}://${req.headers.host}`;
    return parsed.origin === ownOrigin || ALLOWED_ORIGINS.has(parsed.origin);
  } catch {
    return false;
  }
}

function sendJson(req, res, statusCode, payload) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  if (req.headers.origin && ALLOWED_ORIGINS.has(req.headers.origin)) {
    res.setHeader("Access-Control-Allow-Origin", req.headers.origin);
    res.setHeader("Vary", "Origin");
  }
  res.writeHead(statusCode);
  res.end(statusCode === 204 ? undefined : JSON.stringify(payload));
}

function rateLimit(req, res, pathname) {
  const address = req.socket.remoteAddress || "unknown";
  const key = `${address}:${pathname}`;
  const now = Date.now();
  const current = RATE_LIMITS.get(key);
  const limit = pathname === "/api/support" || pathname === "/api/leads" ? 5 : 60;
  const bucket = !current || current.resetAt <= now
    ? { count: 0, resetAt: now + RATE_WINDOW_MS }
    : current;

  bucket.count += 1;
  RATE_LIMITS.set(key, bucket);
  if (RATE_LIMITS.size > 2000) {
    for (const [entry, value] of RATE_LIMITS) {
      if (value.resetAt <= now) RATE_LIMITS.delete(entry);
    }
  }

  if (bucket.count > limit) {
    res.setHeader("Retry-After", String(Math.ceil((bucket.resetAt - now) / 1000)));
    sendJson(req, res, 429, { ok: false, message: "Limite de requisicoes atingido. Tente novamente em instantes." });
    return false;
  }
  return true;
}

async function readJsonBody(req) {
  const contentType = String(req.headers["content-type"] || "").split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json") {
    throw new HttpError(415, "Envie os dados no formato application/json.");
  }

  const length = Number(req.headers["content-length"] || 0);
  if (length > MAX_BODY_BYTES) {
    throw new HttpError(413, "A requisicao excede o tamanho permitido.");
  }

  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      throw new HttpError(413, "A requisicao excede o tamanho permitido.");
    }
    chunks.push(chunk);
  }

  if (size === 0) return {};
  try {
    const value = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (!value || Array.isArray(value) || typeof value !== "object") {
      throw new Error("O corpo precisa ser um objeto JSON.");
    }
    return value;
  } catch {
    throw new HttpError(400, "O JSON enviado e invalido.");
  }
}

function cleanText(value, label, maximum, required = true) {
  if (typeof value !== "string") {
    if (!required && value === undefined) return "";
    throw new HttpError(400, `${label} invalido.`);
  }
  const result = value.trim();
  if ((required && !result) || result.length > maximum) {
    throw new HttpError(400, `${label} deve ter ate ${maximum} caracteres e nao pode ficar vazio.`);
  }
  return result;
}

function cleanEmail(value) {
  const email = cleanText(value, "E-mail", 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    throw new HttpError(400, "Informe um e-mail valido.");
  }
  return email;
}

function checkoutUrl() {
  if (!process.env.CHECKOUT_URL) return "#";
  try {
    const url = new URL(process.env.CHECKOUT_URL);
    if (url.protocol === "https:" || (url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname))) {
      return url.toString();
    }
  } catch {
    return "#";
  }
  return "#";
}

function safeStaticPath(requestTarget) {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(requestTarget, "http://genoma.local").pathname);
  } catch {
    return null;
  }
  if (pathname.includes("\\") || pathname.includes("\0") || /[\u0000-\u001f]/.test(pathname)) return null;

  const relativePath = pathname === "/" ? "html/index.html" : pathname.replace(/^\/+/, "");
  if (!relativePath || relativePath.split(/[\\/]/).some((part) => part.startsWith("."))) return null;

  const resolved = path.resolve(PUBLIC_DIR, relativePath);
  const relative = path.relative(PUBLIC_DIR, resolved);
  if (!relative || relative === ".." || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
    return null;
  }
  return resolved;
}

async function handleApi(req, res, pathname, storage) {
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    return sendJson(req, res, 204, {});
  }

  if (!rateLimit(req, res, pathname)) return;

  if (req.method === "GET" && pathname === "/api/status") {
    return sendJson(req, res, 200, { ok: true, app: "GENOMA", timestamp: new Date().toISOString() });
  }

  if (req.method === "GET" && pathname === "/api/product") {
    return sendJson(req, res, 200, {
      name: "GENOMA",
      subtitle: "Caçador das Loterias",
      type: "Plataforma educativa e calculadora da Mega-Sena",
      price: "R$ 39,90",
      legalNotice: "Material educativo. Nenhuma combinacao garante premio ou aumenta a probabilidade matematica."
    });
  }

  if (req.method === "GET" && pathname === "/api/config") {
    return sendJson(req, res, 200, {
      product: "GENOMA",
      price: "R$ 39,90",
      checkoutUrl: checkoutUrl(),
      checkoutConfigured: checkoutUrl() !== "#",
      ebookAccessConfigured: false
    });
  }

  if (req.method === "GET" && pathname === "/api/ebook") {
    return sendJson(req, res, 503, {
      ok: false,
      message: "A entrega protegida do ebook depende da configuracao de autenticacao e confirmacao real do pagamento."
    });
  }

  if (req.method === "POST" && pathname === "/api/mega-sena/generate") {
    const data = await readJsonBody(req);
    try {
      return sendJson(req, res, 200, generateMegaSena(data));
    } catch (error) {
      return sendJson(req, res, 400, { ok: false, message: error.message });
    }
  }

  if (req.method === "POST" && pathname === "/api/leads") {
    const data = await readJsonBody(req);
    if (data.consent !== true) {
      throw new HttpError(400, "Confirme o aviso de privacidade para enviar o cadastro.");
    }
    const lead = {
      name: cleanText(data.name, "Nome", 120),
      email: cleanEmail(data.email),
      source: cleanText(data.source ?? "landing-page", "Origem", 60)
    };
    storage.saveLead(lead);
    return sendJson(req, res, 201, { ok: true, message: "Cadastro recebido com sucesso." });
  }

  if (req.method === "POST" && pathname === "/api/support") {
    const data = await readJsonBody(req);
    const ticket = {
      name: cleanText(data.name, "Nome", 120),
      email: cleanEmail(data.email),
      subject: cleanText(data.subject, "Assunto", 120),
      message: cleanText(data.message, "Mensagem", 3000)
    };
    storage.saveSupportTicket(ticket);
    return sendJson(req, res, 201, { ok: true, message: "Mensagem registrada para analise do suporte." });
  }

  return sendJson(req, res, 404, { ok: false, message: "Rota da API nao encontrada." });
}

function createServer(options = {}) {
  const storage = createJsonStorage(options.dataDir || DATA_DIR);

  return http.createServer(async (req, res) => {
    applySecurityHeaders(res);
    let pathname;
    try {
      pathname = new URL(req.url, `http://${req.headers.host || "localhost"}`).pathname;
    } catch {
      res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Requisicao invalida.");
    }

    if (pathname.startsWith("/api/")) {
      if (!isAllowedOrigin(req)) {
        return sendJson(req, res, 403, { ok: false, message: "Origem nao autorizada." });
      }

      try {
        return await handleApi(req, res, pathname, storage);
      } catch (error) {
        const status = error instanceof HttpError ? error.status : 500;
        const message = status === 500 ? "Nao foi possivel processar a requisicao." : error.message;
        return sendJson(req, res, status, { ok: false, message });
      }
    }

    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { Allow: "GET, HEAD", "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Metodo nao permitido.");
    }

    const filePath = safeStaticPath(req.url);
    if (!filePath) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Arquivo nao encontrado.");
    }

    try {
      const content = await fs.promises.readFile(filePath);
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, {
        "Content-Type": mimeTypes[ext] || "application/octet-stream",
        "Cache-Control": ext === ".html" ? "no-cache" : "public, max-age=3600"
      });
      return res.end(req.method === "HEAD" ? undefined : content);
    } catch {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Arquivo nao encontrado.");
    }
  });
}

if (require.main === module) {
  createServer().listen(PORT, "0.0.0.0", () => {
    console.log(`GENOMA em execucao na porta ${PORT}`);
  });
}

module.exports = { createServer, safeStaticPath };
