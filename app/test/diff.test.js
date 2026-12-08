import { describe, it, expect } from 'vitest';
import { diffProtocol, splitUnits } from '../src/core/diff.js';
import { PROTOCOL_V1, PROTOCOL_V2 } from '../src/core/sample.js';

const text = (t) => ({ type: 'text', text: t });
const para = (t) => ({ type: 'paragraph', content: [text(t)] });
const head = (level, t) => ({ type: 'heading', attrs: { level }, content: [text(t)] });
const doc = (...c) => ({ version: 1, type: 'doc', content: c });
const tbl = (header, rows) => ({
  type: 'table',
  content: [
    { type: 'tableRow', content: header.map((h) => ({ type: 'tableHeader', content: [para(h)] })) },
    ...rows.map((r) => ({ type: 'tableRow', content: r.map((c) => ({ type: 'tableCell', content: [para(c)] })) })),
  ],
});
const soaDoc = (header, rows) => doc(head(2, '5 Schedule of Activities'), tbl(header, rows));

describe('splitUnits', () => {
  it('splits sentences and list items', () => {
    expect(splitUnits('One. Two! Three?\n- item a. b\n\nLast')).toEqual(['One.', 'Two!', 'Three?', 'item a. b', 'Last']);
    expect(splitUnits('')).toEqual([]);
    expect(splitUnits(undefined)).toEqual([]);
  });
});

describe('diffProtocol text', () => {
  it('returns nothing for identical docs', () => {
    expect(diffProtocol(PROTOCOL_V1, PROTOCOL_V1)).toEqual([]);
  });

  it('reports only the changed sentences, not whole sections', () => {
    const a = doc(head(2, '6 Safety'), para('Keep this. Report within 72 hours. Keep that.'));
    const b = doc(head(2, '6 Safety'), para('Keep this. Report within 24 hours. Keep that.'));
    const [c] = diffProtocol(a, b);
    expect(c).toMatchObject({ kind: 'text', section: '6', sectionTitle: 'Safety', before: 'Report within 72 hours.', after: 'Report within 24 hours.' });
    expect(c.id).toMatch(/^chg-[0-9a-f]{8}$/);
  });

  it('ignores whitespace, case-only and punctuation-only changes', () => {
    const a = doc(head(2, '1 A'), para('Hello   world, this is fine.'));
    const b = doc(head(2, '1 A'), para('hello world this is FINE'));
    expect(diffProtocol(a, b)).toEqual([]);
  });

  it('handles a pure addition and a pure removal of a sentence', () => {
    const base = doc(head(2, '1 A'), para('Alpha.'));
    const more = doc(head(2, '1 A'), para('Alpha. Beta.'));
    expect(diffProtocol(base, more)[0]).toMatchObject({ before: '', after: 'Beta.' });
    expect(diffProtocol(more, base)[0]).toMatchObject({ before: 'Beta.', after: '' });
  });

  it('handles duplicate sentences as a multiset', () => {
    const a = doc(head(2, '1 A'), para('Same. Same.'));
    const b = doc(head(2, '1 A'), para('Same.'));
    expect(diffProtocol(a, b)[0]).toMatchObject({ before: 'Same.', after: '' });
  });

  it('ignores a pure reorder of sentences', () => {
    const a = doc(head(2, '1 A'), para('One. Two.'));
    const b = doc(head(2, '1 A'), para('Two. One.'));
    expect(diffProtocol(a, b)).toEqual([]);
  });

  it('ignores text changes that only add empty punctuation units', () => {
    const a = doc(head(2, '1 A'), para('Real.'));
    const b = doc(head(2, '1 A'), para('Real. ...'));
    expect(diffProtocol(a, b)).toEqual([]);
  });
});

describe('diffProtocol sections', () => {
  it('detects added and removed sections', () => {
    const li = (t) => ({ type: 'listItem', content: [para(t)] });
    const a = doc(head(2, '1 A'), para('Keep.'), head(2, '2 Gone'), para('Old text'));
    const b = doc(head(2, '1 A'), para('Keep.'), head(2, '3 New'), { type: 'bulletList', content: [li('x'), li('y')] });
    const cs = diffProtocol(a, b);
    expect(cs.map((c) => [c.kind, c.section])).toEqual([['section-removed', '2'], ['section-added', '3']]);
    expect(cs[0]).toMatchObject({ before: 'Old text', after: '', sectionTitle: 'Gone' });
    expect(cs[1]).toMatchObject({ before: '', after: 'x; y', sectionTitle: 'New' });
  });
});

describe('diffProtocol Schedule of Activities', () => {
  const H = ['Procedure', 'Screening', 'Visit 1', 'Visit 2'];

  it('reports a cell change with location "Visit / Procedure"', () => {
    const a = soaDoc(H, [['ECG', 'X', '', '']]);
    const b = soaDoc(H, [['ECG', 'X', '', 'X']]);
    expect(diffProtocol(a, b)).toMatchObject([{ kind: 'soa-cell', section: '5', sectionTitle: 'Schedule of Activities', location: 'Visit 2 / ECG', before: '', after: 'X' }]);
  });

  it('treats dashes and case as empty/equal', () => {
    const a = soaDoc(H, [['ECG', 'x', '-', '']]);
    const b = soaDoc(H, [['ecg', 'X', '', '–']]);
    expect(diffProtocol(a, b)).toEqual([]);
  });

  it('detects added and removed rows and columns', () => {
    const a = soaDoc(H, [['ECG', 'X', '', 'X'], ['Labs', 'X', 'X', '']]);
    const b = soaDoc(['Procedure', 'Screening', 'Visit 1', 'Visit 3'], [['ECG', 'X', '', ''], ['MRI', '', 'X', 'X']]);
    const cs = diffProtocol(a, b);
    const by = (k) => cs.filter((c) => c.kind === k);
    expect(by('soa-column-added')).toMatchObject([{ location: 'Visit 3', after: 'MRI: X' }]);
    expect(by('soa-column-removed')).toMatchObject([{ location: 'Visit 2', before: 'ECG: X' }]);
    expect(by('soa-row-added')).toMatchObject([{ location: 'MRI', after: 'Visit 1: X, Visit 3: X' }]);
    expect(by('soa-row-removed')).toMatchObject([{ location: 'Labs', before: 'Screening: X, Visit 1: X' }]);
    expect(by('soa-cell')).toHaveLength(0);
  });

  it('skips the cell diff when only one version has a SoA table', () => {
    const a = doc(head(2, '5 Schedule of Activities'), para('none yet'));
    const b = soaDoc(H, [['ECG', 'X', '', '']]);
    expect(diffProtocol(a, b).filter((c) => c.kind.startsWith('soa'))).toEqual([]);
  });

  it('ids are stable and depend on kind, section and location', () => {
    const a = soaDoc(H, [['ECG', 'X', '', '']]);
    const b = soaDoc(H, [['ECG', 'X', 'X', 'X']]);
    const ids = diffProtocol(a, b).map((c) => c.id);
    expect(new Set(ids).size).toBe(2);
    expect(diffProtocol(a, b).map((c) => c.id)).toEqual(ids);
  });
});

describe('diffProtocol sample v1 -> v2', () => {
  it('finds exactly six changes in section order', () => {
    const cs = diffProtocol(PROTOCOL_V1, PROTOCOL_V2);
    expect(cs.map((c) => [c.kind, c.section, c.location])).toEqual([
      ['text', '4.2', ''],
      ['soa-cell', '5', 'Visit 3 / ECG'],
      ['text', '5.1', ''],
      ['text', '6', ''],
      ['text', '7', ''],
      ['text', '8', ''],
    ]);
    expect(cs[2]).toMatchObject({ before: 'Visit 4 takes place on Day 56 ±3 days.', after: 'Visit 4 takes place on Day 56 ±1 day.' });
    expect(cs[3].before).toContain('72 hours');
    expect(cs[3].after).toContain('24 hours');
    expect(cs[1]).toMatchObject({ before: '', after: 'X' });
  });
});
