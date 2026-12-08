// Parse Atlassian Document Format (Confluence atlas_doc_format) into
// numbered sections and tables. Pure, no Forge imports.
import { collapse, normKey, slugify } from './util.js';

/**
 * @typedef {{number:string,title:string,level:number,text:string}} Section
 * @typedef {{label:string,cells:Object<string,string>}} TableRow
 * @typedef {{title:string,section:string,isSoA:boolean,header:string[],rows:TableRow[]}} Table
 * @typedef {{sections:Section[],tables:Table[]}} ParsedProtocol
 */

const NUMBERED = /^(\d+(?:\.\d+)*)\.?\s+(.+)$/;
const SOA_RE = /schedule of activities/i;

/** Inline text of a node (text, marks ignored, mentions, emoji, hardBreak). */
function inlineText(node) {
  if (!node || typeof node !== 'object') return '';
  switch (node.type) {
    case 'text':
      return node.text ?? '';
    case 'hardBreak':
      return ' ';
    case 'mention':
      return node.attrs?.text || (node.attrs?.id ? `@${node.attrs.id}` : '@user');
    case 'emoji':
      return node.attrs?.text || node.attrs?.shortName || '';
    case 'inlineCard':
      return node.attrs?.url || '';
    case 'status':
      return node.attrs?.text || '';
    case 'date':
      return node.attrs?.timestamp ? new Date(Number(node.attrs.timestamp)).toISOString().slice(0, 10) : '';
    default:
      return Array.isArray(node.content) ? node.content.map(inlineText).join('') : '';
  }
}

/** Text lines of a block node. Lists produce one '- item' line per item. */
function blockLines(node) {
  if (!node || typeof node !== 'object') return [];
  switch (node.type) {
    case 'paragraph':
    case 'heading':
    case 'codeBlock': {
      const t = collapse(inlineText(node));
      return t ? [t] : [];
    }
    case 'bulletList':
    case 'orderedList':
      return (node.content || []).flatMap((li) => listItemLines(li));
    case 'table':
      return tableRows(node).map((r) => r.map((c) => c.text).join(' | '));
    default:
      if (Array.isArray(node.content)) {
        const hasBlocks = node.content.some((c) => c && c.type && !isInline(c.type));
        if (hasBlocks) return node.content.flatMap(blockLines);
        const t = collapse(inlineText(node));
        return t ? [t] : [];
      }
      return [];
  }
}

function isInline(type) {
  return ['text', 'hardBreak', 'mention', 'emoji', 'inlineCard', 'status', 'date'].includes(type);
}

function listItemLines(li) {
  const lines = [];
  const nested = [];
  for (const child of li.content || []) {
    if (child.type === 'bulletList' || child.type === 'orderedList') nested.push(...blockLines(child));
    else lines.push(...blockLines(child));
  }
  const own = lines.join(' ');
  return [...(own ? [`- ${own}`] : []), ...nested];
}

function tableRows(table) {
  return (table.content || [])
    .filter((r) => r.type === 'tableRow')
    .map((r) =>
      (r.content || []).map((c) => ({
        header: c.type === 'tableHeader',
        text: collapse((c.content || []).flatMap(blockLines).join(' ')),
      })),
    );
}

/**
 * @param {object} adf
 * @returns {ParsedProtocol}
 */
export function parseAdf(adf) {
  const sections = [];
  const tables = [];
  const used = new Set();
  /** heading stack of {level,title,number} */
  let stack = [];
  let current = null;
  let currentLines = [];

  const flush = () => {
    if (current) current.text = currentLines.join('\n');
    currentLines = [];
  };

  for (const node of adf?.content || []) {
    if (node.type === 'heading') {
      flush();
      const level = node.attrs?.level ?? 1;
      const raw = collapse(inlineText(node));
      const m = NUMBERED.exec(raw);
      let number = m ? m[1] : slugify(raw);
      const title = m ? collapse(m[2]) : raw;
      if (used.has(number)) {
        let n = 2;
        while (used.has(`${number}-${n}`)) n++;
        number = `${number}-${n}`;
      }
      used.add(number);
      stack = stack.filter((h) => h.level < level);
      stack.push({ level, title, number });
      current = { number, title, level, text: '' };
      sections.push(current);
    } else if (node.type === 'table') {
      const rows = tableRows(node);
      const isSoA = stack.some((h) => SOA_RE.test(h.title));
      const top = stack[stack.length - 1];
      tables.push(buildTable(rows, top, isSoA));
      if (!isSoA) currentLines.push(...blockLines(node));
    } else if (current) {
      currentLines.push(...blockLines(node));
    }
  }
  flush();
  return { sections, tables };
}

function buildTable(rows, heading, isSoA) {
  const headerRow = rows[0] || [];
  const header = headerRow.map((c, i) => c.text || (i === 0 ? 'Label' : `Column ${i + 1}`));
  const seen = new Set();
  const body = [];
  for (const r of rows.slice(1)) {
    const label = r[0]?.text || '';
    if (!label) continue;
    const cells = {};
    for (let i = 1; i < header.length; i++) cells[header[i]] = r[i]?.text ?? '';
    const key = normKey(label);
    if (seen.has(key)) continue; // duplicate procedure labels: first wins
    seen.add(key);
    body.push({ label, cells });
  }
  return {
    title: heading?.title || '',
    section: heading?.number || '',
    isSoA,
    header,
    rows: body,
  };
}
