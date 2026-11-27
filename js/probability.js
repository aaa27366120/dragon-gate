/* 射龍門機率計算核心
 * 純計算模組：不操作畫面、不修改傳入的牌數資料。
 * remainingCounts 可傳入長度 13 的陣列，索引 0 代表 A，索引 12 代表 K。
 */
(function (global) {
  "use strict";

  function validateCounts(remainingCounts) {
    if (!Array.isArray(remainingCounts) || remainingCounts.length !== 13) {
      throw new TypeError("remainingCounts 必須是包含 13 個數字的陣列");
    }

    remainingCounts.forEach((count) => {
      if (!Number.isInteger(count) || count < 0) {
        throw new RangeError("每個點數的剩餘張數必須是非負整數");
      }
    });
  }

  function calculateProbabilities(remainingCounts, firstCard, secondCard) {
    validateCounts(remainingCounts);

    if (
      !Number.isInteger(firstCard) || firstCard < 1 || firstCard > 13 ||
      !Number.isInteger(secondCard) || secondCard < 1 || secondCard > 13
    ) {
      throw new RangeError("前兩張牌必須是 1 到 13 的整數");
    }

    const total = remainingCounts.reduce((sum, count) => sum + count, 0);
    const lower = Math.min(firstCard, secondCard);
    const upper = Math.max(firstCard, secondCard);

    // 撞柱只計算「剩餘牌」中與前兩張牌相同的牌。
    // 若前兩張相同，只會計算該點數一次，不會重複加總。
    const postCount = firstCard === secondCard
      ? remainingCounts[firstCard - 1]
      : remainingCounts[firstCard - 1] + remainingCounts[secondCard - 1];

    let insideCount = 0;
    for (let value = lower + 1; value < upper; value += 1) {
      insideCount += remainingCounts[value - 1];
    }

    // outside 不包含撞柱；A=1、K=13，不採用首尾循環。
    const outsideCount = total - postCount - insideCount;

    function probability(count) {
      return total === 0 ? 0 : count / total;
    }

    return {
      total,
      counts: {
        inside: insideCount,
        outside: outsideCount,
        post: postCount
      },
      probabilities: {
        inside: probability(insideCount),
        outside: probability(outsideCount),
        post: probability(postCount)
      },
      percentages: {
        inside: probability(insideCount) * 100,
        outside: probability(outsideCount) * 100,
        post: probability(postCount) * 100
      },
      range: { lower, upper },
      isPair: firstCard === secondCard
    };
  }

  global.DragonGateProbability = Object.freeze({
    calculateProbabilities
  });
})(window);
