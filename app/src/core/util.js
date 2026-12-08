// Small pure helpers shared by the core modules. No Forge imports.

/** 32-bit FNV-1a hash as 8 hex chars. Deterministic across runs. */
export function hash32(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

/** Collapse whitespace (including nbsp) and trim. */
export function collapse(s) {
  return String(s ?? '').replace(/[\s\u00a0]+/g, ' ').trim();
}

/** Comparison key: case-folded, punctuation-free, whitespace-collapsed. */
export function normKey(s) {
  return collapse(s)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function slugify(s) {
  return collapse(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'section';
}

/** Accepts a Date or an ISO string; returns 'YYYY-MM-DD'. */
export function toIsoDate(d) {
  if (d instanceof Date) return d.toISOString().slice(0, 10);
  return String(d).slice(0, 10);
}

function utcMs(iso) {
  const [y, m, d] = toIsoDate(iso).split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function addDays(iso, n) {
  return new Date(utcMs(iso) + n * 86400000).toISOString().slice(0, 10);
}

/** Whole days from a to b (negative if b is before a). */
export function daysBetween(a, b) {
  return Math.round((utcMs(b) - utcMs(a)) / 86400000);
}

/** '2.0' -> 'v2.0'; 'v2.0' stays. */
export function formatVersion(v) {
  const s = String(v ?? '').trim();
  return /^v/i.test(s) ? s : `v${s}`;
}

/** Natural compare for section numbers like '5.1' vs '5.10' vs '12'. */
export function compareSectionNumbers(a, b) {
  const pa = String(a).split('.');
  const pb = String(b).split('.');
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const x = pa[i];
    const y = pb[i];
    if (x === undefined) return -1;
    if (y === undefined) return 1;
    const nx = Number(x);
    const ny = Number(y);
    if (!Number.isNaN(nx) && !Number.isNaN(ny)) {
      if (nx !== ny) return nx - ny;
    } else if (x !== y) {
      return x < y ? -1 : 1;
    }
  }
  return 0;
}
