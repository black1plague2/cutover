import { describe, it, expect } from 'vitest';
import { hash32, collapse, normKey, slugify, toIsoDate, addDays, daysBetween, formatVersion, compareSectionNumbers } from '../src/core/util.js';

describe('util', () => {
  it('hash is deterministic and 8 hex chars', () => {
    expect(hash32('abc')).toBe(hash32('abc'));
    expect(hash32('abc')).toMatch(/^[0-9a-f]{8}$/);
    expect(hash32('abc')).not.toBe(hash32('abd'));
  });
  it('collapse and normKey', () => {
    expect(collapse('  a   b\n')).toBe('a b');
    expect(collapse(null)).toBe('');
    expect(normKey('Hello, World!  ')).toBe('hello world');
  });
  it('slugify', () => {
    expect(slugify('Hello, World!')).toBe('hello-world');
    expect(slugify('***')).toBe('section');
  });
  it('dates', () => {
    expect(toIsoDate(new Date('2026-12-08T10:00:00Z'))).toBe('2026-12-08');
    expect(toIsoDate('2026-12-08T10:00:00Z')).toBe('2026-12-08');
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(daysBetween('2026-12-01', '2026-12-08')).toBe(7);
    expect(daysBetween('2026-12-08', '2026-12-01')).toBe(-7);
  });
  it('formatVersion', () => {
    expect(formatVersion('2.0')).toBe('v2.0');
    expect(formatVersion('v2.0')).toBe('v2.0');
  });
  it('compareSectionNumbers is natural', () => {
    const sorted = ['5.10', '5.2', '12', '5', 'abc', '5.1'].sort(compareSectionNumbers);
    expect(sorted).toEqual(['5', '5.1', '5.2', '5.10', '12', 'abc']);
    expect(compareSectionNumbers('a', 'b')).toBeLessThan(0);
    expect(compareSectionNumbers('b', 'a')).toBeGreaterThan(0);
    expect(compareSectionNumbers('3', '3')).toBe(0);
  });
});
