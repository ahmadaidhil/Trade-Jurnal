/**
 * Trading calculation utilities
 * Handles P/L, Risk-Reward, Win Rate, Profit Factor, Equity Curve
 */

/**
 * Calculate profit/loss for a trade
 * @param {number} entryPrice
 * @param {number} exitPrice
 * @param {number} positionSize - lot/volume
 * @param {'buy'|'sell'} direction
 * @returns {{ nominal: number, percentage: number }}
 */
export function calculatePL(entryPrice, exitPrice, positionSize, direction) {
  if (!entryPrice || !exitPrice || !positionSize) {
    return { nominal: 0, percentage: 0 };
  }

  let nominal;
  if (direction === 'buy') {
    nominal = (exitPrice - entryPrice) * positionSize;
  } else {
    nominal = (entryPrice - exitPrice) * positionSize;
  }

  const percentage = direction === 'buy'
    ? ((exitPrice - entryPrice) / entryPrice) * 100
    : ((entryPrice - exitPrice) / entryPrice) * 100;

  return {
    nominal: Math.round(nominal * 100) / 100,
    percentage: Math.round(percentage * 100) / 100,
  };
}

/**
 * Calculate risk-reward ratio
 * @param {number} entryPrice
 * @param {number} exitPrice
 * @param {number} stopLoss
 * @param {'buy'|'sell'} direction
 * @returns {number} risk-reward ratio
 */
export function calculateRR(entryPrice, exitPrice, stopLoss, direction) {
  if (!entryPrice || !exitPrice || !stopLoss) return 0;

  let risk, reward;
  if (direction === 'buy') {
    risk = Math.abs(entryPrice - stopLoss);
    reward = exitPrice - entryPrice;
  } else {
    risk = Math.abs(stopLoss - entryPrice);
    reward = entryPrice - exitPrice;
  }

  if (risk === 0) return 0;
  return Math.round((reward / risk) * 100) / 100;
}

/**
 * Calculate win rate from trades
 * @param {Array} trades
 * @returns {number} win rate percentage
 */
export function calculateWinRate(trades) {
  if (!trades || trades.length === 0) return 0;
  const wins = trades.filter(t => t.profitLoss > 0).length;
  return Math.round((wins / trades.length) * 10000) / 100;
}

/**
 * Calculate profit factor (gross profit / gross loss)
 * @param {Array} trades
 * @returns {number}
 */
export function calculateProfitFactor(trades) {
  if (!trades || trades.length === 0) return 0;

  const grossProfit = trades
    .filter(t => t.profitLoss > 0)
    .reduce((sum, t) => sum + t.profitLoss, 0);

  const grossLoss = Math.abs(
    trades
      .filter(t => t.profitLoss < 0)
      .reduce((sum, t) => sum + t.profitLoss, 0)
  );

  if (grossLoss === 0) return grossProfit > 0 ? Infinity : 0;
  return Math.round((grossProfit / grossLoss) * 100) / 100;
}

/**
 * Calculate average risk-reward ratio
 * @param {Array} trades
 * @returns {number}
 */
export function calculateAvgRR(trades) {
  if (!trades || trades.length === 0) return 0;
  const tradesWithRR = trades.filter(t => t.riskRewardRatio && t.riskRewardRatio !== 0);
  if (tradesWithRR.length === 0) return 0;
  const sum = tradesWithRR.reduce((acc, t) => acc + t.riskRewardRatio, 0);
  return Math.round((sum / tradesWithRR.length) * 100) / 100;
}

/**
 * Calculate total P/L
 * @param {Array} trades
 * @returns {number}
 */
export function calculateTotalPL(trades) {
  if (!trades || trades.length === 0) return 0;
  return Math.round(trades.reduce((sum, t) => sum + (t.profitLoss || 0), 0) * 100) / 100;
}

/**
 * Generate equity curve data points
 * @param {Array} trades - sorted by exit time
 * @param {number} initialCapital
 * @returns {Array<{date: string, equity: number, trade: number}>}
 */
export function generateEquityCurve(trades, initialCapital = 10000) {
  if (!trades || trades.length === 0) {
    return [{ date: 'Start', equity: initialCapital, trade: 0 }];
  }

  const sorted = [...trades].sort(
    (a, b) => new Date(a.exitTime) - new Date(b.exitTime)
  );

  const curve = [{ date: 'Start', equity: initialCapital, trade: 0 }];
  let runningEquity = initialCapital;

  sorted.forEach((trade, index) => {
    runningEquity += trade.profitLoss || 0;
    curve.push({
      date: new Date(trade.exitTime).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
      }),
      equity: Math.round(runningEquity * 100) / 100,
      trade: index + 1,
    });
  });

  return curve;
}

/**
 * Calculate max drawdown
 * @param {Array} trades - sorted by exit time
 * @param {number} initialCapital
 * @returns {{ maxDrawdown: number, maxDrawdownPercent: number }}
 */
export function calculateMaxDrawdown(trades, initialCapital = 10000) {
  if (!trades || trades.length === 0) {
    return { maxDrawdown: 0, maxDrawdownPercent: 0 };
  }

  const sorted = [...trades].sort(
    (a, b) => new Date(a.exitTime) - new Date(b.exitTime)
  );

  let peak = initialCapital;
  let equity = initialCapital;
  let maxDD = 0;

  sorted.forEach(trade => {
    equity += trade.profitLoss || 0;
    if (equity > peak) peak = equity;
    const dd = peak - equity;
    if (dd > maxDD) maxDD = dd;
  });

  return {
    maxDrawdown: Math.round(maxDD * 100) / 100,
    maxDrawdownPercent: peak > 0 ? Math.round((maxDD / peak) * 10000) / 100 : 0,
  };
}

/**
 * Get trade statistics summary
 * @param {Array} trades
 * @param {number} initialCapital
 * @returns {Object}
 */
export function getTradeStats(trades, initialCapital = 10000) {
  return {
    totalTrades: trades.length,
    winRate: calculateWinRate(trades),
    totalPL: calculateTotalPL(trades),
    profitFactor: calculateProfitFactor(trades),
    avgRR: calculateAvgRR(trades),
    maxDrawdown: calculateMaxDrawdown(trades, initialCapital),
    wins: trades.filter(t => t.profitLoss > 0).length,
    losses: trades.filter(t => t.profitLoss < 0).length,
    breakeven: trades.filter(t => t.profitLoss === 0).length,
  };
}
