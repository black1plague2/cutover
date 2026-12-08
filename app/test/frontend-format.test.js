import { describe, expect, it } from 'vitest';
import { diffWords, formatDate, formatVersion, humanize, isOverdue, pluralise } from '../src/frontend/components/format.js';

describe('frontend format helpers', () => {
  it('formats versions, dates and labels', () => {
    expect(formatVersion('2.0')).toBe('v2.0');
    expect(formatVersion('v3')).toBe('v3');
    expect(formatVersion(null)).toBe('');
    expect(formatDate('2026-12-09')).toBe('9 Dec 2026');
    expect(formatDate(null)).toBe('No due date');
    expect(humanize('visit-window')).toBe('Visit window');
    expect(pluralise(1, 'site')).toBe('1 site');
    expect(pluralise(4, 'site')).toBe('4 sites');
  });

  it('flags only open tasks past their due date', () => {
    expect(isOverdue('2026-12-01', false, '2026-12-09')).toBe(true);
    expect(isOverdue('2026-12-01', true, '2026-12-09')).toBe(false);
    expect(isOverdue(null, false, '2026-12-09')).toBe(false);
  });

  it('marks the words that differ', () => {
    const diff = diffWords('window plus or minus 3 days', 'window plus or minus 1 days');
    expect(diff.before.filter((p) => p.changed).map((p) => p.text.trim())).toEqual(['3']);
    expect(diff.after.filter((p) => p.changed).map((p) => p.text.trim())).toEqual(['1']);
    expect(diff.after.map((p) => p.text).join('')).toBe('window plus or minus 1 days');
  });
});
