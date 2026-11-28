/* 射龍門機率計算核心：依目前剩餘牌數計算，不預測或假設未來發牌。 */
(function (global) {
  "use strict";

  function validateCounts(counts) {
    if (!Array.isArray(counts) || counts.length !== 13) {
      throw new TypeError("remainingCounts 必須是包含 13 個數字的陣列");
    }
    counts.forEach((count) => {
      if (!Number.isInteger(count) || count < 0) {
        throw new RangeError("每個點數的剩餘張數必須是非負整數");
      }
    });
  }

  function calculateProbabilities(remainingCounts, firstCard, secondCard) {
    validateCounts(remainingCounts);
    if (![firstCard, secondCard].every((card) => Number.isInteger(card) && card >= 1 && card <= 13)) {
      throw new RangeError("前兩張牌必須是 1 到 13 的整數");
    }

    const total = remainingCounts.reduce((sum, count) => sum + count, 0);
    const lower = Math.min(firstCard, secondCard);
    const upper = Math.max(firstCard, secondCard);
    const isPair = firstCard === secondCard;
    const isAdjacent = !isPair && upper - lower === 1;
    const isSevenEight = isAdjacent && lower === 7 && upper === 8;
    const postCount = isPair
      ? remainingCounts[firstCard - 1]
      : remainingCounts[firstCard - 1] + remainingCounts[secondCard - 1];

    let insideCount = 0;
    for (let value = lower + 1; value < upper; value += 1) {
      insideCount += remainingCounts[value - 1];
    }
    const outsideCount = total - postCount - insideCount;

    let aboveCount = 0;
    let belowCount = 0;
    if (isPair || isAdjacent) {
      const highThreshold = isPair ? firstCard : upper;
      const lowThreshold = isPair ? firstCard : lower;
      for (let value = highThreshold + 1; value <= 13; value += 1) aboveCount += remainingCounts[value - 1];
      for (let value = 1; value < lowThreshold; value += 1) belowCount += remainingCounts[value - 1];
    }

    const probability = (count) => total === 0 ? 0 : count / total;
    const counts = { inside: insideCount, outside: outsideCount, post: postCount };
    const probabilities = {
      inside: probability(insideCount),
      outside: probability(outsideCount),
      post: probability(postCount)
    };
    const percentages = {
      inside: probabilities.inside * 100,
      outside: probabilities.outside * 100,
      post: probabilities.post * 100
    };

    if (isPair || isAdjacent) {
      counts.above = aboveCount;
      counts.below = belowCount;
      probabilities.above = probability(aboveCount);
      probabilities.below = probability(belowCount);
      percentages.above = probabilities.above * 100;
      percentages.below = probabilities.below * 100;
    }

    return {
      total, counts, probabilities, percentages,
      range: { lower, upper },
      isPair,
      isAdjacent,
      isSevenEight,
      postMultiplier: isSevenEight ? 2 : (isPair ? 3 : 2)
    };
  }

  global.DragonGateProbability = Object.freeze({ calculateProbabilities });
})(window);
