// Deterministic structured diff of two protocol ADF documents.
import { parseAdf } from './adf.js';
import { collapse, normKey, hash32, compareSectionNumbers } from './util.js';

/**
 * @typedef {'text'|'soa-cell'|'section-added'|'section-removed'|'soa-row-added'|'soa-row-removed'|'soa-column-added'|'soa-column-removed'} ChangeKind
 * @typedef {{id:string,kind:ChangeKind,section:string,sectionTitle:string,location:string,before:string,after:string}} Change
 */

function makeChange(kind, section, sectionTitle, location, before, after) {
  return {
    id: `chg-${hash32(`${kind}|${section}|${location}`)}`,
    kind,
    section,
    sectionTitle,
    location,
    before,
    after,
  };
}

/** Split section text into comparable units: one per list item, else per sentence. */
export function splitUnits(text) {
  const units = [];
  for (const line of String(text || '').split('\n')) {
    const t = line.replace(/^-\s+/, '').trim();
    if (!t) continue;
    if (line.startsWith('- ')) units.push(t);
    else units.push(...t.split(/(?<=[.!?])\s+(?=[A-Z0-9(\u00b1])/).map((s) => s.trim()).filter(Boolean));
  }
  return units;
}

function unitDiff(oldText, newText) {
  const count = (arr) => {
    const m = new Map();
    for (const u of arr) m.set(normKey(u), (m.get(normKey(u)) || 0) + 1);
    return m;
  };
  const oldUnits = splitUnits(oldText);
  const newUnits = splitUnits(newText);
  const oldCounts = count(oldUnits);
  const newCounts = count(newUnits);
  const take = (units, other) => {
    const left = new Map(other);
    return units.filter((u) => {
      const k = normKey(u);
      const n = left.get(k) || 0;
      if (n > 0) {
        left.set(k, n - 1);
        return false;
      }
      return true;
    });
  };
  return {
    removed: take(oldUnits, newCounts).filter((u) => normKey(u)),
    added: take(newUnits, oldCounts).filter((u) => normKey(u)),
  };
}

/** One-line summary of a section's text for added/removed sections. */
function flatten(text) {
  return text.split('\n').map((l) => collapse(l.replace(/^- /, ''))).filter(Boolean).join('; ');
}

function soaTable(parsed) {
  return parsed.tables.find((t) => t.isSoA) || null;
}

const normCell = (s) => normKey(s);

function summariseRow(row, header) {
  return header
    .slice(1)
    .filter((h) => normCell(row.cells[h]))
    .map((h) => `${h}: ${collapse(row.cells[h])}`)
    .join(', ');
}

function diffSoa(oldT, newT) {
  const out = [];
  const section = newT.section || oldT.section;
  const title = newT.title || oldT.title;
  const oldCols = new Map(oldT.header.slice(1).map((h) => [normKey(h), h]));
  const newCols = new Map(newT.header.slice(1).map((h) => [normKey(h), h]));
  const oldRows = new Map(oldT.rows.map((r) => [normKey(r.label), r]));
  const newRows = new Map(newT.rows.map((r) => [normKey(r.label), r]));

  const colValues = (rows, col) =>
    rows
      .filter((r) => normCell(r.cells[col]))
      .map((r) => `${r.label}: ${collapse(r.cells[col])}`)
      .join(', ');

  for (const [k, name] of newCols) {
    if (!oldCols.has(k)) out.push(makeChange('soa-column-added', section, title, name, '', colValues(newT.rows, name)));
  }
  for (const [k, name] of oldCols) {
    if (!newCols.has(k)) out.push(makeChange('soa-column-removed', section, title, name, colValues(oldT.rows, name), ''));
  }
  for (const [k, row] of newRows) {
    if (!oldRows.has(k)) out.push(makeChange('soa-row-added', section, title, row.label, '', summariseRow(row, newT.header)));
  }
  for (const [k, row] of oldRows) {
    if (!newRows.has(k)) out.push(makeChange('soa-row-removed', section, title, row.label, summariseRow(row, oldT.header), ''));
  }
  for (const [rk, newRow] of newRows) {
    const oldRow = oldRows.get(rk);
    if (!oldRow) continue;
    for (const [ck, newName] of newCols) {
      const oldName = oldCols.get(ck);
      if (!oldName) continue;
      const before = collapse(oldRow.cells[oldName]);
      const after = collapse(newRow.cells[newName]);
      if (normCell(before) === normCell(after)) continue;
      out.push(makeChange('soa-cell', section, title, `${newName} / ${newRow.label}`, before, after));
    }
  }
  return out;
}

/**
 * Diff two protocol ADF documents.
 * Whitespace, case-only and punctuation-only differences are ignored.
 * @param {object} oldAdf
 * @param {object} newAdf
 * @returns {Change[]} ordered by section number, then kind
 */
export function diffProtocol(oldAdf, newAdf) {
  const oldP = parseAdf(oldAdf);
  const newP = parseAdf(newAdf);
  const oldSecs = new Map(oldP.sections.map((s) => [s.number, s]));
  const newSecs = new Map(newP.sections.map((s) => [s.number, s]));
  const changes = [];

  for (const s of newP.sections) {
    const o = oldSecs.get(s.number);
    if (!o) {
      changes.push(makeChange('section-added', s.number, s.title, '', '', flatten(s.text)));
      continue;
    }
    if (normKey(o.text) === normKey(s.text)) continue;
    const { removed, added } = unitDiff(o.text, s.text);
    if (!removed.length && !added.length) continue;
    changes.push(makeChange('text', s.number, s.title, '', removed.join(' '), added.join(' ')));
  }
  for (const o of oldP.sections) {
    if (!newSecs.has(o.number)) {
      changes.push(makeChange('section-removed', o.number, o.title, '', flatten(o.text), ''));
    }
  }

  const oldT = soaTable(oldP);
  const newT = soaTable(newP);
  if (oldT && newT) changes.push(...diffSoa(oldT, newT));

  return changes
    .map((c, i) => ({ c, i }))
    .sort((a, b) => compareSectionNumbers(a.c.section, b.c.section) || a.i - b.i)
    .map((x) => x.c);
}
