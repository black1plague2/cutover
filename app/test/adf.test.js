import { describe, it, expect } from 'vitest';
import { parseAdf } from '../src/core/adf.js';
import { PROTOCOL_V1 } from '../src/core/sample.js';

const text = (t, marks) => ({ type: 'text', text: t, ...(marks ? { marks } : {}) });
const para = (...c) => ({ type: 'paragraph', content: c });
const head = (level, t) => ({ type: 'heading', attrs: { level }, content: [text(t)] });
const doc = (...c) => ({ version: 1, type: 'doc', content: c });
const row = (...cells) => ({ type: 'tableRow', content: cells.map((c) => ({ type: 'tableCell', content: [para(text(c))] })) });
const hrow = (...cells) => ({ type: 'tableRow', content: cells.map((c) => ({ type: 'tableHeader', content: [para(text(c))] })) });

describe('parseAdf', () => {
  it('anchors sections by heading numbers and keeps own text', () => {
    const r = parseAdf(doc(head(2, '5 Schedule'), para(text('Top.')), head(3, '5.1.2 Deep'), para(text('Deeper.')), head(2, '6. Safety'), para(text('S.'))));
    expect(r.sections.map((s) => [s.number, s.title, s.text])).toEqual([
      ['5', 'Schedule', 'Top.'],
      ['5.1.2', 'Deep', 'Deeper.'],
      ['6', 'Safety', 'S.'],
    ]);
  });

  it('falls back to a slug for unnumbered headings and dedupes duplicates', () => {
    const r = parseAdf(doc(head(1, 'Study Title!'), head(2, 'Notes'), head(2, 'Notes'), head(2, 'Notes')));
    expect(r.sections.map((s) => s.number)).toEqual(['study-title', 'notes', 'notes-2', 'notes-3']);
  });

  it('ignores content before the first heading and handles empty docs', () => {
    expect(parseAdf(doc(para(text('orphan')))).sections).toEqual([]);
    expect(parseAdf(undefined)).toEqual({ sections: [], tables: [] });
  });

  it('flattens marks, hard breaks, mentions, emoji, cards, status, dates', () => {
    const r = parseAdf(
      doc(
        head(2, '1 A'),
        para(
          text('Bold', [{ type: 'strong' }]),
          text(' text'),
          { type: 'hardBreak' },
          text('next '),
          { type: 'mention', attrs: { id: 'u1', text: '@Ana' } },
          { type: 'mention', attrs: { id: 'u2' } },
          { type: 'mention', attrs: {} },
          { type: 'emoji', attrs: { shortName: ':smile:' } },
          { type: 'emoji', attrs: { text: 'ok' } },
          { type: 'inlineCard', attrs: { url: 'http://x' } },
          { type: 'status', attrs: { text: 'DONE' } },
          { type: 'date', attrs: { timestamp: '1796083200000' } },
          { type: 'date', attrs: {} },
          { type: 'weird', content: [text('inner')] },
          { type: 'weird2' },
        ),
      ),
    );
    expect(r.sections[0].text).toBe('Bold text next @Ana@u2@user:smile:okhttp://xDONE2026-12-01inner');
  });

  it('renders lists, nested lists, quotes and panels as lines', () => {
    const li = (...c) => ({ type: 'listItem', content: c });
    const r = parseAdf(
      doc(
        head(2, '1 A'),
        { type: 'bulletList', content: [li(para(text('one')), { type: 'bulletList', content: [li(para(text('nested')))] }), li(para(text('two')))] },
        { type: 'orderedList', content: [li(para(text('first')))] },
        { type: 'blockquote', content: [para(text('quoted'))] },
        { type: 'panel', content: [{ type: 'bulletList', content: [li(para(text('in panel')))] }] },
        { type: 'codeBlock', content: [text('code')] },
        { type: 'paragraph', content: [] },
        { type: 'rule' },
        { type: 'mediaSingle', content: [{ type: 'media' }] },
        { type: 'extension', content: [text('inline-only ext')] },
        'junk',
        { type: 'bulletList', content: [li()] },
      ),
    );
    expect(r.sections[0].text.split('\n')).toEqual(['- one', '- nested', '- two', '- first', 'quoted', '- in panel', 'code', 'inline-only ext']);
  });

  it('parses the Schedule of Activities table under a heading (case-insensitive)', () => {
    const r = parseAdf(
      doc(
        head(2, '5 schedule OF activities'),
        { type: 'table', content: [hrow('Procedure', 'Screening', 'Visit 1', ''), row('ECG', 'X', ''), row('', 'X'), row('ecg', 'dup'), row('Labs', 'X', 'X', 'Y')] },
      ),
    );
    expect(r.tables).toHaveLength(1);
    const t = r.tables[0];
    expect(t.isSoA).toBe(true);
    expect(t.section).toBe('5');
    expect(t.title).toBe('schedule OF activities');
    expect(t.header).toEqual(['Procedure', 'Screening', 'Visit 1', 'Column 4']);
    expect(t.rows).toEqual([
      { label: 'ECG', cells: { Screening: 'X', 'Visit 1': '', 'Column 4': '' } },
      { label: 'Labs', cells: { Screening: 'X', 'Visit 1': 'X', 'Column 4': 'Y' } },
    ]);
  });

  it('treats a table under a SoA subsection as the SoA, and other tables as plain text', () => {
    const r = parseAdf(
      doc(
        head(2, '5 Schedule of Activities'),
        head(3, '5.1 Detail'),
        { type: 'table', content: [hrow('', 'A'), row('r', 'x')] },
        head(2, '6 Other'),
        { type: 'table', content: [hrow('Name', 'Val'), row('k', 'v')] },
        { type: 'table', content: [] },
      ),
    );
    expect(r.tables.map((t) => [t.section, t.isSoA])).toEqual([['5.1', true], ['6', false], ['6', false]]);
    expect(r.tables[0].header[0]).toBe('Label');
    expect(r.sections.find((s) => s.number === '6').text).toBe('Name | Val\nk | v');
    expect(r.sections.find((s) => s.number === '5.1').text).toBe('');
  });

  it('table before any heading has empty title and section', () => {
    const r = parseAdf(doc({ type: 'table', content: [hrow('A', 'B'), row('x', 'y')] }));
    expect(r.tables[0]).toMatchObject({ title: '', section: '', isSoA: false });
  });

  it('parses the sample protocol sections and the SoA', () => {
    const r = parseAdf(PROTOCOL_V1);
    expect(r.sections.map((s) => s.number)).toEqual(['cardia-2-protocol-fictional-sample-no-real-data', '1', '2', '3', '4', '4.1', '4.2', '5', '5.1', '6', '7', '8']);
    expect(r.tables[0].header).toEqual(['Procedure', 'Screening', 'Visit 1', 'Visit 2', 'Visit 3', 'Visit 4', 'Visit 5']);
    expect(r.tables[0].rows.find((x) => x.label === 'ECG').cells['Visit 3']).toBe('');
  });
});
