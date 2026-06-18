const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT || 3000);
const ROOT = path.join(__dirname, "..");
const PUBLIC_DIR = ROOT;
const DATA_DIR = path.join(ROOT, "data");
const LEADS_FILE = path.join(DATA_DIR, "leads.json");
const SUPPORT_FILE = path.join(DATA_DIR, "support.json");
const DEFAULT_PRICE = "R$ 39,90";

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".pdf": "application/pdf",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon"
};

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(JSON.stringify(payload, null, 2));
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1_000_000) {
        req.destroy();
        reject(new Error("Payload muito grande."));
      }
    });
    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(LEADS_FILE)) {
    fs.writeFileSync(LEADS_FILE, "[]", "utf8");
  }

  if (!fs.existsSync(SUPPORT_FILE)) {
    fs.writeFileSync(SUPPORT_FILE, "[]", "utf8");
  }
}

function saveLead(lead) {
  ensureDataFile();
  const current = JSON.parse(fs.readFileSync(LEADS_FILE, "utf8"));
  current.push({
    id: cryptoRandomId(),
    name: lead.name || "",
    email: lead.email || "",
    source: lead.source || "landing-page",
    createdAt: new Date().toISOString()
  });
  fs.writeFileSync(LEADS_FILE, JSON.stringify(current, null, 2), "utf8");
}

function saveSupportTicket(ticket) {
  ensureDataFile();
  const current = JSON.parse(fs.readFileSync(SUPPORT_FILE, "utf8"));
  current.push({
    id: cryptoRandomId(),
    name: ticket.name || "",
    email: ticket.email || "",
    subject: ticket.subject || "",
    message: ticket.message || "",
    status: "open",
    createdAt: new Date().toISOString()
  });
  fs.writeFileSync(SUPPORT_FILE, JSON.stringify(current, null, 2), "utf8");
}

function cryptoRandomId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function normalizeNumbers(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  return [...new Set(
    value
      .map((item) => Number(item))
      .filter((item) => Number.isInteger(item) && item >= 1 && item <= 60)
  )].sort((a, b) => a - b);
}

function parseHistory(history) {
  if (!Array.isArray(history)) {
    return [];
  }

  return history
    .map((draw) => normalizeNumbers(draw).slice(0, 6))
    .filter((draw) => draw.length === 6);
}

function buildFrequency(history) {
  const frequency = new Map();
  for (let number = 1; number <= 60; number += 1) {
    frequency.set(number, 0);
  }

  for (const draw of history) {
    for (const number of draw) {
      frequency.set(number, frequency.get(number) + 1);
    }
  }

  return frequency;
}

function combinationStats(numbers, frequency) {
  const sorted = [...numbers].sort((a, b) => a - b);
  const sum = sorted.reduce((total, number) => total + number, 0);
  const odd = sorted.filter((number) => number % 2 !== 0).length;
  const low = sorted.filter((number) => number <= 30).length;
  const dateZone = sorted.filter((number) => number <= 31).length;
  const decades = new Set(sorted.map((number) => Math.floor((number - 1) / 10))).size;
  let consecutivePairs = 0;

  for (let index = 1; index < sorted.length; index += 1) {
    if (sorted[index] === sorted[index - 1] + 1) {
      consecutivePairs += 1;
    }
  }

  const historyScore = sorted.reduce(
    (total, number) => total + (frequency.get(number) || 0),
    0
  );

  return {
    sorted,
    sum,
    odd,
    even: 6 - odd,
    low,
    high: 6 - low,
    dateZone,
    decades,
    consecutivePairs,
    historyScore
  };
}

function scoreCombination(numbers, frequency, strategy) {
  const stats = combinationStats(numbers, frequency);
  let score = 100;

  score -= Math.abs(stats.sum - 183) * 0.55;
  score -= Math.abs(stats.odd - 3) * 8;
  score -= Math.abs(stats.low - 3) * 7;
  score -= Math.max(0, stats.dateZone - 4) * 10;
  score -= Math.max(0, 4 - stats.decades) * 8;
  score -= Math.max(0, stats.consecutivePairs - 1) * 12;

  if (strategy === "hot") {
    score += stats.historyScore * 0.5;
  } else if (strategy === "cold") {
    score -= stats.historyScore * 0.5;
  } else if (strategy === "anti-popular") {
    score -= stats.dateZone * 5;
    score -= stats.consecutivePairs * 8;
  } else {
    score -= Math.abs(stats.historyScore - 3) * 0.3;
  }

  return {
    score: Number(score.toFixed(2)),
    stats
  };
}

function createCandidate(pool, fixedNumbers) {
  const candidate = new Set(fixedNumbers);

  while (candidate.size < 6 && candidate.size < pool.length + fixedNumbers.length) {
    const randomIndex = Math.floor(Math.random() * pool.length);
    candidate.add(pool[randomIndex]);
  }

  return [...candidate].sort((a, b) => a - b);
}

function generateMegaSena(data) {
  const requestedGames = Number(data.games || data.count || 6);
  const games = Math.min(Math.max(requestedGames, 1), 20);
  const strategy = ["balanced", "hot", "cold", "anti-popular"].includes(data.strategy)
    ? data.strategy
    : "balanced";
  const fixedNumbers = normalizeNumbers(data.fixedNumbers || data.fixed || []);
  const excludedNumbers = normalizeNumbers(data.excludedNumbers || data.excluded || []);
  const history = parseHistory(data.history || []);

  if (fixedNumbers.length > 5) {
    return {
      ok: false,
      message: "Use no maximo 5 dezenas fixas. A sexta precisa ser calculada."
    };
  }

  const blocked = new Set(excludedNumbers);
  const pool = [];
  for (let number = 1; number <= 60; number += 1) {
    if (!blocked.has(number) && !fixedNumbers.includes(number)) {
      pool.push(number);
    }
  }

  if (pool.length + fixedNumbers.length < 6) {
    return {
      ok: false,
      message: "Nao ha dezenas suficientes depois dos bloqueios."
    };
  }

  const frequency = buildFrequency(history);
  const seen = new Set();
  const candidates = [];
  const attempts = Math.max(1500, games * 500);

  for (let index = 0; index < attempts; index += 1) {
    const candidate = createCandidate(pool, fixedNumbers);
    if (candidate.length !== 6) {
      continue;
    }

    const key = candidate.join("-");
    if (seen.has(key)) {
      continue;
    }

    seen.add(key);
    const result = scoreCombination(candidate, frequency, strategy);
    candidates.push({
      numbers: candidate,
      score: result.score,
      stats: result.stats
    });
  }

  candidates.sort((a, b) => b.score - a.score);

  return {
    ok: true,
    strategy,
    games: candidates.slice(0, games),
    criteria: [
      "Equilibrio entre pares e impares",
      "Equilibrio entre dezenas baixas e altas",
      "Diversidade por faixas de dezenas",
      "Controle de sequencias consecutivas",
      "Reducao de padroes populares quando aplicavel"
    ],
    legalNotice:
      "Resultado educativo. A API nao preve sorteios e nao garante premio."
  };
}

function safeStaticPath(urlPath) {
  const cleanPath = decodeURIComponent(urlPath.split("?")[0]);
  const filePath = cleanPath === "/" ? "/html/index.html" : cleanPath;
  const resolved = path.normalize(path.join(PUBLIC_DIR, filePath));
  if (!resolved.startsWith(PUBLIC_DIR)) {
    return null;
  }
  return resolved;
}

async function handleApi(req, res, pathname) {
  if (req.method === "OPTIONS") {
    return sendJson(res, 200, { ok: true });
  }

  if (req.method === "GET" && pathname === "/api/status") {
    return sendJson(res, 200, {
      ok: true,
      app: "GENOMA",
      environment: process.env.NODE_ENV || "development",
      timestamp: new Date().toISOString()
    });
  }

  if (req.method === "GET" && pathname === "/api/product") {
    return sendJson(res, 200, {
      name: "GENOMA",
      subtitle: "A inteligencia por tras das decisoes",
      type: "Ebook educacional e calculadora online",
      price: DEFAULT_PRICE,
      legalNotice:
        "Material educativo. Nao existe garantia de ganhos em jogos de azar."
    });
  }

  if (req.method === "GET" && pathname === "/api/config") {
    return sendJson(res, 200, {
      product: "GENOMA",
      price: DEFAULT_PRICE,
      checkoutUrl: process.env.CHECKOUT_URL || "#",
      supportEnabled: true
    });
  }

  if (req.method === "POST" && pathname === "/api/mega-sena/generate") {
    try {
      const body = await readRequestBody(req);
      const data = body ? JSON.parse(body) : {};
      const result = generateMegaSena(data);
      return sendJson(res, result.ok ? 200 : 400, result);
    } catch (error) {
      return sendJson(res, 400, {
        ok: false,
        message: "Nao foi possivel gerar as combinacoes."
      });
    }
  }

  if (req.method === "POST" && pathname === "/api/leads") {
    try {
      const body = await readRequestBody(req);
      const data = body ? JSON.parse(body) : {};

      if (!data.email || !String(data.email).includes("@")) {
        return sendJson(res, 400, {
          ok: false,
          message: "Informe um e-mail valido."
        });
      }

      saveLead(data);
      return sendJson(res, 201, {
        ok: true,
        message: "Cadastro recebido com sucesso."
      });
    } catch (error) {
      return sendJson(res, 400, {
        ok: false,
        message: "Nao foi possivel processar os dados enviados."
      });
    }
  }

  if (req.method === "POST" && pathname === "/api/support") {
    try {
      const body = await readRequestBody(req);
      const data = body ? JSON.parse(body) : {};

      if (!data.name || !data.email || !String(data.email).includes("@") || !data.message) {
        return sendJson(res, 400, {
          ok: false,
          message: "Preencha nome, e-mail e mensagem."
        });
      }

      saveSupportTicket(data);
      return sendJson(res, 201, {
        ok: true,
        message: "Mensagem enviada. Nosso suporte vai analisar seu pedido."
      });
    } catch (error) {
      return sendJson(res, 400, {
        ok: false,
        message: "Nao foi possivel registrar o suporte."
      });
    }
  }

  return sendJson(res, 404, {
    ok: false,
    message: "Rota da API nao encontrada."
  });
}

function serveStatic(req, res) {
  const filePath = safeStaticPath(req.url);
  if (!filePath) {
    res.writeHead(403);
    return res.end("Acesso negado.");
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Arquivo nao encontrado.");
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      "Content-Type": mimeTypes[ext] || "application/octet-stream"
    });
    res.end(content);
  });
}

const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, `http://${req.headers.host}`);

  if (pathname.startsWith("/api/")) {
    return handleApi(req, res, pathname);
  }

  return serveStatic(req, res);
});

server.listen(PORT, () => {
  console.log(`GENOMA rodando em http://127.0.0.1:${PORT}`);
});
