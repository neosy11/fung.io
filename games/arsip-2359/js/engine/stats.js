import { SUBTESTS } from '../data/sectors.js';

const sum = (p, attr, key) => Object.entries(SUBTESTS)
  .filter(([, s]) => !attr || s.attr === attr)
  .reduce((t, [id]) => t + (p.history[id]?.[key] || 0), 0);

// null = belum ada data
export function attributes(p) {
  const nA = sum(p, 'atk', 'n'), nF = sum(p, 'focus', 'n'), n = sum(p, null, 'n');
  return {
    atk: nA ? Math.round(100 * (0.7 * sum(p, 'atk', 'correct') + 0.3 * sum(p, 'atk', 'fast')) / nA) : null,
    focus: nF ? Math.round(100 * sum(p, 'focus', 'correct') / nF) : null,
    def: n ? Math.round(100 * (1 - sum(p, null, 'mistakes') / n)) : null
  };
}

export const accuracy = (p, id) => {
  const h = p.history[id];
  return h?.n ? h.correct / h.n : null;
};

// Subtes terlemah di antara yang sudah pernah dilatih
export function weakest(p) {
  const tried = Object.keys(SUBTESTS).filter((id) => accuracy(p, id) !== null);
  if (tried.length < 2) return null;
  return tried.reduce((w, id) => (accuracy(p, id) < accuracy(p, w) ? id : w));
}
