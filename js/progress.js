// Player progress, kept only in localStorage (nothing leaves the device).
const KEY = 'hidden-treasure-hunt.v1';
const PLAYERS = ['kid1', 'kid2', 'grownup'];

function fresh() {
  const player = (little) => ({ lang: 'en', little, pics: {}, stickers: {}, coins: 0, partial: {}, last: null, recent: [], adapt: false, hintTypes: {} });
  return {
    current: 'kid1',
    settings: { rate: 0.85, sound: true, unlockAll: false },
    players: { kid1: player(false), kid2: player(true), grownup: player(false) },
  };
}

let state = load();
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.players) { for (const id of PLAYERS) s.players[id] ||= fresh().players[id]; return s; }
  } catch { /* ignore */ }
  return fresh();
}
export function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or private mode */ } }

export const players = PLAYERS;
export const settings = () => state.settings;
export const player = () => state.players[state.current];
export const currentPlayerId = () => state.current;
export function setPlayer(id) { state.current = id; save(); }
export function resetPlayer() { state.players[state.current] = fresh().players[state.current]; save(); }

const picKey = (level, idx) => `${level}-${idx}`;
export const picResult = (level, idx) => player().pics[picKey(level, idx)] || null;
export function picturesDone(level) { let n = 0; for (let i = 0; i < 10; i++) if (picResult(level, i)) n++; return n; }
export function levelStars(level) { let s = 0; for (let i = 0; i < 10; i++) s += picResult(level, i)?.stars || 0; return s; }
export const isWon = (level) => picturesDone(level) >= 10;
export function isUnlocked(level) {
  if (level <= 20 || state.settings.unlockAll) return true;
  return isWon(level - 1);
}
export function totalStars() { return Object.values(player().pics).reduce((a, p) => a + p.stars, 0); }

/** Record a finished picture, keep the best stars, update gentle adaptivity. Returns {wonNow}. */
export function recordPicture(level, idx, { stars, hints, hintTypes, found }) {
  const p = player();
  const wasWon = isWon(level);
  const k = picKey(level, idx);
  const prev = p.pics[k];
  p.pics[k] = { stars: Math.max(stars, prev?.stars || 0), hints: prev ? Math.min(prev.hints, hints) : hints, plays: (prev?.plays || 0) + 1 };
  delete p.partial[k]; delete p.partial[k + 'L'];
  for (const id of found) p.stickers[id] = (p.stickers[id] || 0) + 1;
  for (const [t, n] of Object.entries(hintTypes)) {
    const e = (p.hintTypes[t] ||= { hints: 0, tasks: 0 });
    e.hints += n.hints; e.tasks += n.tasks;
  }
  // gentle adaptivity (never announced)
  p.recent = [...(p.recent || []), hints].slice(-3);
  if (p.recent.length === 3 && p.recent.every(h => h >= 3)) p.adapt = true;
  if (p.recent.length === 3 && p.recent.every(h => h === 0)) p.adapt = false;
  p.last = { level, idx };
  save();
  return { wonNow: !wasWon && isWon(level) };
}
export function savePartial(level, idx, little, uids, hints) {
  player().partial[picKey(level, idx) + (little ? 'L' : '')] = { uids, hints };
  player().last = { level, idx };
  save();
}
export const getPartial = (level, idx, little) => player().partial[picKey(level, idx) + (little ? 'L' : '')] || null;
/** Golden coin of a level's treasure picture (one bonus sticker per level). */
export function addCoin(level) { const p = player(); p.coinLevels ||= {}; if (!p.coinLevels[level]) { p.coinLevels[level] = true; p.coins = Object.keys(p.coinLevels).length; save(); } }
export const hasCoin = (level) => !!player().coinLevels?.[level];
/** An island is complete when its 5 levels are won; its chest opens once. */
export const islandComplete = (island) => [1, 2, 3, 4, 5].every(k => isWon(island * 5 + k));
export const chestOpened = (island) => !!player().chests?.[island];
export function openChest(island) { const p = player(); p.chests ||= {}; p.chests[island] = true; save(); }
export const stickers = () => player().stickers;

export function stats() {
  const p = player();
  const byIsland = [0, 0, 0, 0, 0, 0];
  let hints = 0, n = 0;
  for (const [k, v] of Object.entries(p.pics)) { byIsland[Math.floor((+k.split('-')[0] - 1) / 5)]++; hints += v.hints; n++; }
  return { byIsland, avgHints: n ? hints / n : 0, hintTypes: p.hintTypes, coins: p.coins, stickers: Object.keys(p.stickers).length };
}
