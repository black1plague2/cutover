import { describe, it, expect } from 'vitest';
import { DEFAULT_PLAYBOOK, buildPlan } from '../src/core/playbook.js';

const sites = [{ id: 'S01', name: 'Boston' }, { id: 'S02', name: 'Madrid' }];
const amendment = { id: 'amd1', toVersion: '2.0' };
const ch = (o) => ({ id: 'c1', kind: 'text', section: '6', sectionTitle: 'Safety Reporting', location: '', before: '72 h', after: '24 h', class: 'safety-reporting', ...o });
const build = (changes, extra = {}) => buildPlan({ amendment, changes, sites, today: '2026-12-08', ...extra });

describe('DEFAULT_PLAYBOOK', () => {
  it('has about 9 templates covering the four gates with unique ids', () => {
    const t = DEFAULT_PLAYBOOK.templates;
    expect(t.length).toBeGreaterThanOrEqual(8);
    expect(new Set(t.map((x) => x.id)).size).toBe(t.length);
    expect(new Set(t.map((x) => x.gate))).toEqual(new Set(['ethics', 'consent', 'training', 'systems']));
  });
});

describe('buildPlan', () => {
  it('returns [] with no changes', () => {
    expect(build([])).toEqual([]);
    expect(build(undefined)).toEqual([]);
  });

  it('always adds ethics per site for a non-administrative change', () => {
    const plan = build([ch()]);
    expect(plan.filter((p) => p.gate === 'ethics').map((p) => p.siteId)).toEqual(['S01', 'S02']);
  });

  it('fills tokens, dates, ids and flags', () => {
    const item = build([ch()]).find((p) => p.siteId === 'S02' && p.templateId === 'tpl-ethics');
    expect(item).toMatchObject({
      id: 'amd1:S02:tpl-ethics',
      amendmentId: 'amd1',
      gate: 'ethics',
      dueDate: '2026-12-22',
      issueKey: null,
      done: false,
      changeIds: ['c1'],
    });
    expect(item.summary).toBe('Submit protocol v2.0 amendment to the ethics committee at S02 (Madrid)');
    expect(item.role).toBeTruthy();
  });

  it('description cites section, location, class, before and after', () => {
    const [item] = build([ch({ kind: 'soa-cell', section: '5', sectionTitle: 'Schedule of Activities', location: 'Visit 3 / ECG', before: '', after: 'X', class: 'procedure' })]);
    expect(item.description).toContain('Section 5, Schedule of Activities, Visit 3 / ECG [procedure]');
    expect(item.description).toContain('Before: (none)');
    expect(item.description).toContain('After: X');
    expect(item.description).toContain('decision support');
  });

  it('dedupes a template triggered by several changes into one item citing all of them', () => {
    const plan = build([ch({ id: 'a', class: 'procedure', section: '5' }), ch({ id: 'b', class: 'eligibility', section: '4.2' })], { sites: [sites[0]] });
    const training = plan.filter((p) => p.templateId === 'tpl-training');
    expect(training).toHaveLength(1);
    expect(training[0].changeIds).toEqual(['a', 'b']);
    expect(training[0].description).toContain('Section 5');
    expect(training[0].description).toContain('Section 4.2');
    expect(training[0].description).toContain('2 changes');
  });

  it('is deterministic', () => {
    expect(build([ch()])).toEqual(build([ch()]));
  });

  it('administrative-only amendment yields only a file-note systems task', () => {
    const plan = build([ch({ class: 'administrative' })]);
    expect(plan.map((p) => p.templateId)).toEqual(['tpl-file-note', 'tpl-file-note']);
    expect(plan.every((p) => p.gate === 'systems')).toBe(true);
  });

  it('administrative changes in a mixed amendment add no file note', () => {
    const plan = build([ch({ class: 'administrative', id: 'adm' }), ch({ id: 'x', class: 'consent' })]);
    expect(plan.some((p) => p.templateId === 'tpl-file-note')).toBe(false);
    expect(plan.some((p) => p.changeIds.includes('adm'))).toBe(false);
  });

  it('administrative-only with a playbook lacking a file note yields nothing', () => {
    const pb = { templates: DEFAULT_PLAYBOOK.templates.filter((t) => !t.adminOnly) };
    expect(build([ch({ class: 'administrative' })], { playbook: pb })).toEqual([]);
  });

  it('honours custom playbooks and Date input for today', () => {
    const pb = { templates: [{ id: 't', class: 'consent', gate: 'consent', summary: '{version}/{site}/{site}', role: 'r', dueOffsetDays: 1 }] };
    const plan = buildPlan({ amendment, changes: [ch({ class: 'consent' })], sites: [sites[0]], playbook: pb, today: new Date('2026-12-08T12:00:00Z') });
    expect(plan).toHaveLength(1);
    expect(plan[0].summary).toBe('v2.0/S01 (Boston)/S01 (Boston)');
    expect(plan[0].dueDate).toBe('2026-12-09');
  });

  it('a lone eligibility change gives ethics, training and eligibility checklist', () => {
    const plan = build([ch({ class: 'eligibility' })], { sites: [sites[0]] });
    expect(plan.map((p) => p.templateId)).toEqual(['tpl-ethics', 'tpl-training', 'tpl-eligibility-checklist']);
  });
});
