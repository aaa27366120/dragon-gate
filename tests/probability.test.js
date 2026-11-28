// 使用 Node.js 內建測試工具：node --test tests/probability.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const sandbox = { window: {} };
vm.runInNewContext(
  fs.readFileSync("js/probability.js", "utf8"),
  sandbox
);

const calculate = sandbox.window.DragonGateProbability.calculateProbabilities;
const freshDeck = () => Array(13).fill(4);

test("單副牌：5、9 的區間、區間外與撞柱張數正確", () => {
  const result = calculate(freshDeck(), 5, 9);

  assert.equal(result.total, 52);
  assert.equal(result.counts.inside, 12);
  assert.equal(result.counts.outside, 32);
  assert.equal(result.counts.post, 8);
  assert.equal(
    result.counts.inside + result.counts.outside + result.counts.post,
    52
  );
});

test("前兩張相同：撞柱只計算該點數一次", () => {
  const result = calculate(freshDeck(), 7, 7);

  assert.equal(result.counts.inside, 0);
  assert.equal(result.counts.outside, 48);
  assert.equal(result.counts.post, 4);
});

test("已發出部分牌後，使用剩餘牌數計算", () => {
  const remaining = freshDeck();
  remaining[4] -= 1; // 已發出一張 5
  remaining[8] -= 1; // 已發出一張 9

  const result = calculate(remaining, 5, 9);

  assert.equal(result.total, 50);
  assert.equal(result.counts.inside, 12);
  assert.equal(result.counts.outside, 30);
  assert.equal(result.counts.post, 6);
});

test("A 與 K 不採首尾循環，兩者之間有 11 個點數", () => {
  const result = calculate(freshDeck(), 1, 13);

  assert.equal(result.counts.inside, 44);
  assert.equal(result.counts.outside, 0);
  assert.equal(result.counts.post, 8);
});

test("剩餘牌數為零時，機率回傳 0，不產生 NaN", () => {
  const result = calculate(Array(13).fill(0), 5, 9);

  assert.equal(result.total, 0);
  assert.equal(result.probabilities.inside, 0);
  assert.equal(result.probabilities.outside, 0);
  assert.equal(result.probabilities.post, 0);
});

test("拒絕不合法的剩餘牌數", () => {
  assert.throws(() => calculate(Array(12).fill(4), 5, 9), TypeError);
  assert.throws(() => calculate([...freshDeck().slice(0, 12), -1], 5, 9), RangeError);
});

test("對子：分別計算猜大、猜小與撞柱機率", () => {
  const result = calculate(freshDeck(), 7, 7);

  assert.equal(result.counts.above, 20);
  assert.equal(result.counts.below, 24);
  assert.equal(result.counts.post, 4);
  assert.equal(
    result.counts.above + result.counts.below + result.counts.post,
    52
  );
  assert.equal(result.percentages.above, (24 / 52) * 100);
  assert.equal(result.percentages.below, (24 / 52) * 100);
});

test("7、8 特殊門：分開計算大於 8、小於 7 與撞柱", () => {
  const remaining = freshDeck();
  remaining[6] -= 1; // 門柱已發出一張 7
  remaining[7] -= 1; // 門柱已發出一張 8
  const result = calculate(remaining, 7, 8);

  assert.equal(result.isSevenEight, true);
  assert.equal(result.total, 50);
  assert.equal(result.counts.above, 20);
  assert.equal(result.counts.below, 24);
  assert.equal(result.counts.post, 6);
  assert.equal(result.postMultiplier, 2);
  assert.equal(result.counts.above + result.counts.below + result.counts.post, 50);
});
