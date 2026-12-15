const STRATEGIES = new Set(["balanced", "anti-popular", "hot", "cold"]);

function parseNumberList(value, label, maximum = 60) {
  if (!Array.isArray(value)) {
    throw new Error(`${label} deve ser uma lista de dezenas.`);
  }

  if (value.length > maximum) {
    throw new Error(`${label} excede o limite permitido.`);
  }

  const numbers = value.map(Number);
  if (numbers.some((number) => !Number.isInteger(number) || number < 1 || number > 60)) {
    throw new Error(`${label} deve conter dezenas inteiras entre 1 e 60.`);
  }

  if (new Set(numbers).size !== numbers.length) {
    throw new Error(`${label} nao pode conter dezenas repetidas.`);
  }

  return numbers.sort((a, b) => a - b);
}

function parseHistory(value) {
  if (value === undefined) {
    return [];
  }

  if (!Array.isArray(value) || value.length > 1000) {
    throw new Error("O historico deve conter no maximo 1000 concursos validos.");
  }

  return value.map((draw, index) => {
    const numbers = parseNumberList(draw, `Concurso ${index + 1}`, 6);
    if (numbers.length !== 6) {
      throw new Error(`O concurso ${index + 1} precisa ter exatamente seis dezenas.`);
    }
    return numbers;
  });
}

function buildFrequency(history) {
  const frequency = new Map(Array.from({ length: 60 }, (_, index) => [index + 1, 0]));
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

  const historyScore = sorted.reduce((total, number) => total + frequency.get(number), 0);
  return {
    numbers: sorted,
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
  }

  return { score: Number(score.toFixed(2)), stats };
}

function createCandidate(pool, fixedNumbers) {
  const numbers = new Set(fixedNumbers);
  while (numbers.size < 6) {
    numbers.add(pool[Math.floor(Math.random() * pool.length)]);
  }
  return [...numbers].sort((a, b) => a - b);
}

function generateMegaSena(data = {}) {
  const requestedGames = Number(data.games ?? data.count ?? 6);
  if (!Number.isInteger(requestedGames) || requestedGames < 1 || requestedGames > 20) {
    throw new Error("A quantidade de jogos deve ser um numero inteiro entre 1 e 20.");
  }

  const strategy = data.strategy ?? "balanced";
  if (!STRATEGIES.has(strategy)) {
    throw new Error("Estrategia nao reconhecida.");
  }

  const fixedNumbers = parseNumberList(data.fixedNumbers ?? data.fixed ?? [], "Dezenas fixas", 5);
  const excludedNumbers = parseNumberList(data.excludedNumbers ?? data.excluded ?? [], "Dezenas bloqueadas");
  const blocked = new Set(excludedNumbers);
  if (fixedNumbers.some((number) => blocked.has(number))) {
    throw new Error("Uma dezena nao pode ser fixa e bloqueada ao mesmo tempo.");
  }

  const history = parseHistory(data.history);
  if (strategy === "hot" || strategy === "cold") {
    throw new Error("Analise de frequencia indisponivel: ainda nao existe uma fonte historica oficial conectada e validada.");
  }

  const pool = Array.from({ length: 60 }, (_, index) => index + 1)
    .filter((number) => !blocked.has(number) && !fixedNumbers.includes(number));

  if (pool.length + fixedNumbers.length < 6) {
    throw new Error("Nao ha dezenas suficientes depois dos bloqueios.");
  }

  const frequency = buildFrequency(history);
  const seen = new Set();
  const candidates = [];
  const attempts = Math.max(5000, requestedGames * 2500);

  for (let index = 0; index < attempts && candidates.length < requestedGames * 20; index += 1) {
    const numbers = createCandidate(pool, fixedNumbers);
    const key = numbers.join("-");
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    const result = scoreCombination(numbers, frequency, strategy);
    candidates.push({ numbers, score: result.score, stats: result.stats });
  }

  candidates.sort((a, b) => b.score - a.score);
  const games = candidates.slice(0, requestedGames);
  if (games.length !== requestedGames) {
    throw new Error(`Foi possivel gerar apenas ${games.length} dos ${requestedGames} jogos solicitados com esses filtros.`);
  }

  return {
    ok: true,
    strategy,
    games,
    criteria: [
      "Equilibrio descritivo entre pares e impares",
      "Distribuicao entre dezenas baixas e altas",
      "Diversidade por faixas de dezenas",
      "Controle de sequencias consecutivas",
      "Frequencia historica somente quando um historico valido e enviado"
    ],
    legalNotice: "Todas as combinacoes validas de seis dezenas tem a mesma probabilidade matematica. Os filtros sao heuristicas educativas e nao preveem nem aumentam a chance de premio."
  };
}

module.exports = { generateMegaSena, parseHistory, parseNumberList };
