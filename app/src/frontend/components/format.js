const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** '2.0' -> 'v2.0'; labels that already start with v are kept. */
export function formatVersion(label) {
  if (label == null || label === '') return '';
  const text = String(label);
  return /^v/i.test(text) ? text : `v${text}`;
}

/** 'change-class' -> 'Change class'. */
export function humanize(value) {
  const text = String(value ?? '').replace(/[-_]+/g, ' ').trim();
  return text ? text[0].toUpperCase() + text.slice(1) : '';
}

/** '2026-12-09' -> '9 Dec 2026'; anything else is returned as is. */
export function formatDate(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? '');
  if (!match) return iso || 'No due date';
  return `${Number(match[3])} ${MONTHS[Number(match[2]) - 1]} ${match[1]}`;
}

export function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function isOverdue(dueDate, done, today = todayIso()) {
  return Boolean(dueDate) && !done && dueDate < today;
}

export function pluralise(count, singular, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}

const words = (text) => String(text ?? '').split(/\s+/).filter(Boolean);

function segments(list, start, end) {
  const parts = [
    { text: list.slice(0, start).join(' '), changed: false },
    { text: list.slice(start, list.length - end).join(' '), changed: true },
    { text: list.slice(list.length - end).join(' '), changed: false },
  ].filter((part) => part.text);
  return parts.map((part, index) => ({ ...part, text: index < parts.length - 1 ? `${part.text} ` : part.text }));
}

/**
 * Word-level diff by common prefix and suffix. Returns the before and after
 * texts split into parts, with `changed` set on the words that differ.
 */
export function diffWords(before, after) {
  const a = words(before);
  const b = words(after);
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start += 1;
  let end = 0;
  while (end < a.length - start && end < b.length - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end += 1;
  return { before: segments(a, start, end), after: segments(b, start, end) };
}

const MARK = /^(x|✓|✔|yes)$/i;

/** Plain sentence for a Schedule of Activities cell that was ticked or cleared, or null for any other change. */
export function soaCellSentence({ kind, location, before, after }) {
  if (kind !== 'soa-cell' || !location || !location.includes(' / ')) return null;
  const [visit, procedure] = location.split(' / ');
  const was = MARK.test(String(before || '').trim());
  const now = MARK.test(String(after || '').trim());
  const wasEmpty = !String(before || '').trim();
  const nowEmpty = !String(after || '').trim();
  if (wasEmpty && now) return `${procedure} is now done at ${visit}.`;
  if (was && nowEmpty) return `${procedure} is no longer done at ${visit}.`;
  return null;
}

/** Page id from a bare number or a pasted Confluence page URL, else null. */
export function pageIdFrom(input) {
  const text = String(input || '').trim();
  if (/^\d+$/.test(text)) return text;
  const match = /\/pages\/(?:[a-z0-9-]+\/)?(\d+)(?:[/?#]|$)/i.exec(text);
  return match ? match[1] : null;
}
