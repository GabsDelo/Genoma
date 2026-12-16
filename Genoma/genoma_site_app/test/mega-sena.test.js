const test = require("node:test");
const assert = require("node:assert/strict");
const { generateMegaSena, parseHistory } = require("../backend/mega-sena");

test("gera a quantidade solicitada de combinacoes unicas e validas", () => {
  const result = generateMegaSena({ games: 8, strategy: "balanced" });
  assert.equal(result.games.length, 8);
  const keys = new Set();

  for (const game of result.games) {
    assert.equal(game.numbers.length, 6);
    assert.deepEqual(game.numbers, [...game.numbers].sort((a, b) => a - b));
    assert.equal(new Set(game.numbers).size, 6);
    assert.ok(game.numbers.every((number) => Number.isInteger(number) && number >= 1 && number <= 60));
    keys.add(game.numbers.join("-"));
  }

  assert.equal(keys.size, 8);
  assert.match(result.legalNotice, /mesma probabilidade matematica/i);
});

test("respeita dezenas fixas e bloqueadas", () => {
  const result = generateMegaSena({
    games: 3,
    fixedNumbers: [4, 11],
    excludedNumbers: [1, 2, 3]
  });
  for (const game of result.games) {
    assert.ok(game.numbers.includes(4));
    assert.ok(game.numbers.includes(11));
    assert.ok(!game.numbers.some((number) => [1, 2, 3].includes(number)));
  }
});

test("recusa quantidade, dezenas e conflitos invalidos", () => {
  assert.throws(() => generateMegaSena({ games: 21 }), /entre 1 e 20/);
  assert.throws(() => generateMegaSena({ fixedNumbers: [0] }), /entre 1 e 60/);
  assert.throws(() => generateMegaSena({ fixedNumbers: [4, 4] }), /repetidas/);
  assert.throws(() => generateMegaSena({ fixedNumbers: [4], excludedNumbers: [4] }), /fixa e bloqueada/);
  assert.throws(() => generateMegaSena({ strategy: "unknown" }), /Estrategia nao reconhecida/);
});

test("nao aceita frequencia sem fonte oficial integrada", () => {
  const history = [[1, 2, 3, 4, 5, 6]];
  assert.throws(() => generateMegaSena({ strategy: "hot", history }), /fonte historica oficial/);
  assert.throws(() => generateMegaSena({ strategy: "cold", history }), /fonte historica oficial/);
});

test("valida o formato do historico quando ele e analisado", () => {
  assert.deepEqual(parseHistory([[6, 5, 4, 3, 2, 1]]), [[1, 2, 3, 4, 5, 6]]);
  assert.throws(() => parseHistory([[1, 2, 3]]), /exatamente seis dezenas/);
  assert.throws(() => parseHistory([[1, 2, 3, 4, 5, 60, 12]]), /excede o limite/);
});
