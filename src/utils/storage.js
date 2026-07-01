/**
 * LocalStorage data layer
 * Provides CRUD operations for Users, Trades, and Journal Entries
 */

import { calculatePL, calculateRR } from './calculations';

const KEYS = {
  USER: 'tj_user',
  TRADES: 'tj_trades',
  JOURNAL: 'tj_journal',
  TAGS: 'tj_tags',
};

// ─── Helpers ───────────────────────────────────────────────

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

function getItem(key) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

function setItem(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// ─── User / Auth ───────────────────────────────────────────

export function getUser() {
  return getItem(KEYS.USER);
}

export function setUser(userData) {
  setItem(KEYS.USER, userData);
}

export function registerUser({ name, email, password, tradingType, initialCapital }) {
  const user = {
    id: generateId(),
    name,
    email,
    password, // In real app, this would be hashed server-side
    tradingType: tradingType || 'forex',
    initialCapital: parseFloat(initialCapital) || 10000,
    createdAt: new Date().toISOString(),
  };
  setUser(user);
  return user;
}

export function loginUser(email, password) {
  const user = getUser();
  if (!user) return { success: false, error: 'Akun tidak ditemukan. Silakan register terlebih dahulu.' };
  if (user.email !== email || user.password !== password) {
    return { success: false, error: 'Email atau password salah.' };
  }
  return { success: true, user };
}

export function updateUser(updates) {
  const user = getUser();
  if (!user) return null;
  const updated = { ...user, ...updates };
  setUser(updated);
  return updated;
}

export function logoutUser() {
  // Don't delete data, just mark as logged out
  const user = getUser();
  if (user) {
    setUser({ ...user, isLoggedIn: false });
  }
}

export function isLoggedIn() {
  const user = getUser();
  return user && user.isLoggedIn === true;
}

// ─── Trades ────────────────────────────────────────────────

export function getTrades() {
  return getItem(KEYS.TRADES) || [];
}

export function getTradeById(id) {
  const trades = getTrades();
  return trades.find(t => t.id === id) || null;
}

export function addTrade(tradeData) {
  const trades = getTrades();

  // Auto-calculate P/L and RR
  const pl = calculatePL(
    parseFloat(tradeData.entryPrice),
    parseFloat(tradeData.exitPrice),
    parseFloat(tradeData.positionSize),
    tradeData.direction
  );

  const rr = calculateRR(
    parseFloat(tradeData.entryPrice),
    parseFloat(tradeData.exitPrice),
    parseFloat(tradeData.stopLoss),
    tradeData.direction
  );

  const trade = {
    id: generateId(),
    instrument: tradeData.instrument || '',
    direction: tradeData.direction || 'buy',
    entryPrice: parseFloat(tradeData.entryPrice) || 0,
    exitPrice: parseFloat(tradeData.exitPrice) || 0,
    positionSize: parseFloat(tradeData.positionSize) || 0,
    stopLoss: parseFloat(tradeData.stopLoss) || 0,
    takeProfit: parseFloat(tradeData.takeProfit) || 0,
    entryTime: tradeData.entryTime || new Date().toISOString(),
    exitTime: tradeData.exitTime || new Date().toISOString(),
    profitLoss: pl.nominal,
    profitLossPercent: pl.percentage,
    riskRewardRatio: rr,
    strategyTag: tradeData.strategyTag || '',
    emotionTag: tradeData.emotionTag || '',
    screenshotUrl: tradeData.screenshotUrl || '',
    notes: tradeData.notes || '',
    createdAt: new Date().toISOString(),
  };

  trades.push(trade);
  setItem(KEYS.TRADES, trades);
  return trade;
}

export function updateTrade(id, tradeData) {
  const trades = getTrades();
  const index = trades.findIndex(t => t.id === id);
  if (index === -1) return null;

  // Recalculate P/L and RR
  const pl = calculatePL(
    parseFloat(tradeData.entryPrice),
    parseFloat(tradeData.exitPrice),
    parseFloat(tradeData.positionSize),
    tradeData.direction
  );

  const rr = calculateRR(
    parseFloat(tradeData.entryPrice),
    parseFloat(tradeData.exitPrice),
    parseFloat(tradeData.stopLoss),
    tradeData.direction
  );

  trades[index] = {
    ...trades[index],
    ...tradeData,
    entryPrice: parseFloat(tradeData.entryPrice) || 0,
    exitPrice: parseFloat(tradeData.exitPrice) || 0,
    positionSize: parseFloat(tradeData.positionSize) || 0,
    stopLoss: parseFloat(tradeData.stopLoss) || 0,
    takeProfit: parseFloat(tradeData.takeProfit) || 0,
    profitLoss: pl.nominal,
    profitLossPercent: pl.percentage,
    riskRewardRatio: rr,
    updatedAt: new Date().toISOString(),
  };

  setItem(KEYS.TRADES, trades);
  return trades[index];
}

export function deleteTrade(id) {
  const trades = getTrades();
  const filtered = trades.filter(t => t.id !== id);
  setItem(KEYS.TRADES, filtered);
  return filtered;
}

/**
 * Filter trades by criteria
 */
export function filterTrades({ dateFrom, dateTo, instrument, strategy, emotion, search } = {}) {
  let trades = getTrades();

  if (dateFrom) {
    trades = trades.filter(t => new Date(t.exitTime) >= new Date(dateFrom));
  }
  if (dateTo) {
    const end = new Date(dateTo);
    end.setHours(23, 59, 59, 999);
    trades = trades.filter(t => new Date(t.exitTime) <= end);
  }
  if (instrument) {
    trades = trades.filter(t =>
      t.instrument.toLowerCase().includes(instrument.toLowerCase())
    );
  }
  if (strategy) {
    trades = trades.filter(t => t.strategyTag === strategy);
  }
  if (emotion) {
    trades = trades.filter(t => t.emotionTag === emotion);
  }
  if (search) {
    const q = search.toLowerCase();
    trades = trades.filter(t =>
      (t.notes && t.notes.toLowerCase().includes(q)) ||
      (t.instrument && t.instrument.toLowerCase().includes(q))
    );
  }

  return trades;
}

// ─── Journal Entries ───────────────────────────────────────

export function getJournalEntries() {
  return getItem(KEYS.JOURNAL) || [];
}

export function getJournalEntryById(id) {
  const entries = getJournalEntries();
  return entries.find(e => e.id === id) || null;
}

export function addJournalEntry(entryData) {
  const entries = getJournalEntries();
  const entry = {
    id: generateId(),
    date: entryData.date || new Date().toISOString().split('T')[0],
    title: entryData.title || '',
    content: entryData.content || '',
    mood: entryData.mood || 'neutral',
    createdAt: new Date().toISOString(),
  };
  entries.push(entry);
  setItem(KEYS.JOURNAL, entries);
  return entry;
}

export function updateJournalEntry(id, entryData) {
  const entries = getJournalEntries();
  const index = entries.findIndex(e => e.id === id);
  if (index === -1) return null;

  entries[index] = {
    ...entries[index],
    ...entryData,
    updatedAt: new Date().toISOString(),
  };
  setItem(KEYS.JOURNAL, entries);
  return entries[index];
}

export function deleteJournalEntry(id) {
  const entries = getJournalEntries();
  const filtered = entries.filter(e => e.id !== id);
  setItem(KEYS.JOURNAL, filtered);
  return filtered;
}

// ─── Predefined Tags ──────────────────────────────────────

export const STRATEGY_TAGS = [
  'Breakout',
  'Scalping',
  'Swing',
  'Trend Following',
  'Counter-Trend',
  'Range Trading',
  'News Trading',
  'Support/Resistance',
  'Moving Average',
  'Supply & Demand',
  'Lainnya',
];

export const EMOTION_TAGS = [
  'Tenang',
  'Percaya Diri',
  'Ragu-Ragu',
  'FOMO',
  'Takut',
  'Serakah',
  'Frustrasi',
  'Revenge Trading',
  'Overconfident',
  'Netral',
];

export const INSTRUMENTS = [
  'EUR/USD',
  'GBP/USD',
  'USD/JPY',
  'XAU/USD',
  'BTC/USD',
  'ETH/USD',
  'IHSG',
  'BBCA',
  'BBRI',
  'TLKM',
];
