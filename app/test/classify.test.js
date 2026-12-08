import { describe, it, expect } from 'vitest';
import { classifyChange, classifyChanges, CLASSIFICATION_RULES, CHANGE_CLASSES, DEFAULT_RULE, getRule } from '../src/core/classify.js';

const c = (o) => ({ kind: 'text', section: '1', sectionTitle: 'Other', location: '', before: '', after: '', ...o });

describe('classifyChange', () => {
  it.each([
    [c({ kind: 'soa-cell', location: 'Visit 3 / ECG', after: 'X' }), 'procedure', 'soa-procedure'],
    [c({ kind: 'soa-row-added', location: 'MRI' }), 'procedure', 'soa-procedure'],
    [c({ kind: 'soa-row-removed', location: 'MRI' }), 'procedure', 'soa-procedure'],
    [c({ kind: 'soa-column-added', location: 'Visit 6' }), 'visit-schedule', 'soa-structure-columns'],
    [c({ kind: 'soa-column-removed', location: 'Visit 6' }), 'visit-schedule', 'soa-structure-columns'],
    [c({ sectionTitle: 'Exclusion Criteria', after: 'x' }), 'eligibility', 'title-eligibility'],
    [c({ sectionTitle: 'Inclusion Criteria', after: 'x' }), 'eligibility', 'title-eligibility'],
    [c({ sectionTitle: 'Safety Reporting', after: 'x' }), 'safety-reporting', 'title-safety'],
    [c({ sectionTitle: 'Informed Consent', after: 'x' }), 'consent', 'title-consent'],
    [c({ sectionTitle: 'Visit Windows', after: 'x' }), 'visit-schedule', 'title-visit-schedule'],
    [c({ sectionTitle: 'Administrative Information', after: 'phone 1' }), 'administrative', 'title-administrative'],
    [c({ after: 'Report each SAE within 24 hours.' }), 'safety-reporting', 'content-safety'],
    [c({ before: 'Report within 72 hours', after: 'Report within 24 hours' }), 'safety-reporting', 'content-safety'],
    [c({ after: 'Participants must re-consent.' }), 'consent', 'content-consent'],
    [c({ after: 'The ICF is updated.' }), 'consent', 'content-consent'],
    [c({ after: 'Exclusion criteria now include X.' }), 'eligibility', 'content-eligibility'],
    [c({ after: 'Visit 4 is Day 56 ±1 day.' }), 'visit-schedule', 'content-visit-schedule'],
    [c({ after: 'The window is narrower.' }), 'visit-schedule', 'content-visit-schedule'],
    [c({ after: 'An ECG is recorded.' }), 'procedure', 'content-procedure'],
    [c({ after: 'Call the new phone number.' }), 'administrative', 'content-administrative'],
    [c({ after: 'Something entirely different.' }), 'procedure', 'default-unmatched'],
  ])('%#', (change, cls, rule) => {
    expect(classifyChange(change)).toEqual({ class: cls, rule });
  });

  it('treats a one-character wording fix as a typo (administrative)', () => {
    const r = classifyChange(c({ sectionTitle: 'Study Design', before: 'The studdy is randomised and blinded.', after: 'The study is randomised and blinded.' }));
    expect(r).toEqual({ class: 'administrative', rule: 'typo-edit' });
  });

  it('does not treat a number change as a typo', () => {
    const r = classifyChange(c({ sectionTitle: 'Study Design', before: 'Treatment lasts 12 weeks in total here.', after: 'Treatment lasts 13 weeks in total here.' }));
    expect(r.rule).not.toBe('typo-edit');
  });

  it('title rules beat content rules', () => {
    expect(classifyChange(c({ sectionTitle: 'Informed Consent', after: 'ECG at Visit 3' })).class).toBe('consent');
  });

  it('uses only the allowed classes and every rule is well formed', () => {
    for (const r of CLASSIFICATION_RULES) {
      expect(CHANGE_CLASSES).toContain(r.class);
      expect(Boolean(r.id && r.description) && typeof r.test === 'function').toBe(true);
    }
    expect(CHANGE_CLASSES).toHaveLength(6);
    expect(new Set(CLASSIFICATION_RULES.map((r) => r.id)).size).toBe(CLASSIFICATION_RULES.length);
  });

  it('classifyChanges annotates copies and getRule looks rules up', () => {
    const orig = c({ sectionTitle: 'Informed Consent', after: 'x' });
    const [out] = classifyChanges([orig]);
    expect(out).toMatchObject({ class: 'consent', classSource: 'rule', rule: 'title-consent' });
    expect(orig.class).toBeUndefined();
    expect(getRule('title-consent').class).toBe('consent');
    expect(getRule(DEFAULT_RULE.id)).toBe(DEFAULT_RULE);
    expect(getRule('nope')).toBeNull();
  });
});
