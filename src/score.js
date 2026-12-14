// src/score.js

export const DEFAULTS = {
  minScore: 0.5,   // items scoring below this are dropped
  minSuffix: 3,    // shortest tail of the input considered
  maxResults: 8,   // how many matches to return
};

const stripAccents = (s) =>
  s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

// "Côte d'Ivoire" -> "cotedivoire"
export const normalize = (s) =>
  stripAccents(s).replace(/[^\p{L}\p{N}]/gu, '');

// "Côte d'Ivoire" -> ["cote", "divoire"]
const words = (s) =>
  stripAccents(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(normalize);

// Build a searchable index once, up front.
// items: [{ value, label, aliases? }, ...]
export function createIndex(items) {
  return items.map((item) => {
    const names = [item.label, ...(item.aliases || [])];
    return {
      item,                                   // keep the original object
      forms: names.map(normalize),            // whole names
      words: names.flatMap(words),            // individual words
    };
  });
}

// Edit distance between q and the best-matching substring of t.
function approxDistance(q, t) {
  let prev = new Array(t.length + 1).fill(0);
  for (let i = 1; i <= q.length; i++) {
    const cur = [i];
    for (let j = 1; j <= t.length; j++) {
      const cost = q[i - 1] === t[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
    }
    prev = cur;
  }
  return Math.min(...prev);
}

// How well one string matches one entry, 0..1
function termScore(q, entry) {
  const allowed = q.length <= 3 ? 0 : q.length <= 6 ? 1 : q.length <= 12 ? 2 : 3;

  let best = 0;
  for (const f of entry.forms) {
    if (f === q) return 1;
    if (f.startsWith(q)) best = Math.max(best, 0.97);
    else if (f.includes(q)) best = Math.max(best, 0.9);
  }
  for (const w of entry.words) {
    if (w.startsWith(q)) best = Math.max(best, 0.93);
  }
  if (best > 0) return best;

  for (const f of [...entry.forms, ...entry.words]) {
    const d = approxDistance(q, f);
    if (d <= allowed) best = Math.max(best, 0.85 - 0.5 * (d / q.length));
  }
  return best;
}

// Try every tail of the input and keep the best score.
function optionScore(input, entry, minSuffix) {
  const b = normalize(input);
  if (!b) return 0;
  const floor = Math.min(minSuffix, b.length);
  let best = 0;
  for (let start = 0; b.length - start >= floor; start++) {
    const suffix = b.slice(start);
    const coverage = suffix.length / b.length;
    const s = termScore(suffix, entry) * (0.6 + 0.4 * coverage);
    if (s > best) best = s;
  }
  return best;
}

// The main function. Returns an array of the original items, best match first.
export function search(input, index, options = {}) {
  const { minScore, minSuffix, maxResults } = { ...DEFAULTS, ...options };

  if (!normalize(input)) {
    return index.slice(0, maxResults).map((e) => e.item);
  }

  return index
    .map((entry) => ({ entry, score: optionScore(input, entry, minSuffix) }))
    .filter((r) => r.score >= minScore)
    .sort((a, b) =>
      b.score - a.score || a.entry.item.label.localeCompare(b.entry.item.label))
    .slice(0, maxResults)
    .map((r) => r.entry.item);
}