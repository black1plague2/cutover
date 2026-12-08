import { describe, it, expect } from 'vitest';
import { diffProtocol } from '../src/core/diff.js';
import { classifyChanges } from '../src/core/classify.js';
import { buildPlan } from '../src/core/playbook.js';
import { computeReadiness, studySummary } from '../src/core/readiness.js';
import { evaluateVisit } from '../src/core/gate.js';
import { PROTOCOL_V1, PROTOCOL_V2, SAMPLE_SITES, SAMPLE_STUDY, SAMPLE_VISIT_ISSUES } from '../src/core/sample.js';

const today = '2026-12-08';
const amendment = { id: SAMPLE_STUDY.amendmentId, fromVersion: SAMPLE_STUDY.fromVersion, toVersion: SAMPLE_STUDY.toVersion };

describe('end to end: CARDIA-2 v1.0 -> v2.0', () => {
  const changes = classifyChanges(diffProtocol(PROTOCOL_V1, PROTOCOL_V2));
  const plan = buildPlan({ amendment, changes, sites: SAMPLE_SITES, today });
  const readinessOf = (items) =>
    computeReadiness({ sites: SAMPLE_SITES, planItems: items, fromVersion: '1.0', toVersion: '2.0', amendmentApprovedAt: SAMPLE_STUDY.amendmentApprovedAt, today });

  it('finds exactly six classified changes', () => {
    expect(changes.map((c) => [c.section, c.kind, c.class])).toEqual([
      ['4.2', 'text', 'eligibility'],
      ['5', 'soa-cell', 'procedure'],
      ['5.1', 'text', 'visit-schedule'],
      ['6', 'text', 'safety-reporting'],
      ['7', 'text', 'consent'],
      ['8', 'text', 'administrative'],
    ]);
    expect(new Set(changes.map((c) => c.id)).size).toBe(6);
    expect(changes[0].after).toBe('QTc interval above 470 ms at screening.');
    expect(changes[1]).toMatchObject({ location: 'Visit 3 / ECG', before: '', after: 'X' });
  });

  it('proposes 8 tasks per site (32 total) and nothing for the administrative change', () => {
    expect(plan).toHaveLength(32);
    const s1 = plan.filter((p) => p.siteId === 'S01');
    expect(s1.map((p) => p.templateId)).toEqual([
      'tpl-ethics', 'tpl-icf-revise', 'tpl-reconsent', 'tpl-training',
      'tpl-edc-calendar', 'tpl-manuals', 'tpl-eligibility-checklist', 'tpl-safety-process',
    ]);
    expect(plan.every((p) => !p.changeIds.includes(changes[5].id))).toBe(true);
    expect(new Set(plan.map((p) => p.id)).size).toBe(32);
    expect(s1[0].description).toContain('Section 4.2');
    expect(s1[0].description).toContain('Visit 3 / ECG');
  });

  it('is blocked everywhere at first, clears S01 when its items are done, and gates visits', () => {
    let r = readinessOf(plan);
    expect(studySummary(r)).toMatchObject({ clearedCount: 0, total: 4 });
    expect(r.every((x) => x.runningVersion === '1.0' && x.mixedVersionDays === 7)).toBe(true);

    const items = plan.map((p) => (p.siteId === 'S01' ? { ...p, done: true } : { ...p }));
    items.find((p) => p.siteId === 'S02' && p.gate === 'ethics').done = true;
    r = readinessOf(items);
    const s = studySummary(r);
    expect(s.clearedCount).toBe(1);
    expect(s.sitesBlocked.map((b) => b.siteId)).toEqual(['S02', 'S03', 'S04']);
    expect(r[0]).toMatchObject({ siteId: 'S01', cleared: true, runningVersion: '2.0' });

    const bySite = Object.fromEntries(r.map((x) => [x.siteId, x]));
    const visits = SAMPLE_VISIT_ISSUES.map((i) => evaluateVisit(i, bySite));
    expect(visits.map((v) => v.applies)).toEqual([true, true, true, true, false]);
    expect(visits.map((v) => v.blocked)).toEqual([false, true, true, true, false]);
    expect(visits[1].message).toBe('Site S02 is not cleared for protocol v2.0: consent, training, systems open');
  });
});
