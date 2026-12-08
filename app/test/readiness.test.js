import { describe, it, expect } from 'vitest';
import { computeReadiness, studySummary, GATES } from '../src/core/readiness.js';

const sites = [{ id: 'S01', name: 'Boston' }, { id: 'S02', name: 'Madrid' }, { id: 'S03', name: 'Melbourne' }];
const item = (siteId, gate, done) => ({ siteId, gate, done });
const base = { sites, fromVersion: '1.0', toVersion: '2.0', amendmentApprovedAt: '2026-12-01', today: '2026-12-08' };

describe('computeReadiness', () => {
  it('marks gates n/a, open or done and clears sites with no open gates', () => {
    const planItems = [
      item('S01', 'ethics', true), item('S01', 'training', true),
      item('S02', 'ethics', true), item('S02', 'training', false), item('S02', 'training', true), item('S02', 'systems', false),
    ];
    const [s1, s2, s3] = computeReadiness({ ...base, planItems });
    expect(s1).toMatchObject({ siteId: 'S01', siteName: 'Boston', cleared: true, runningVersion: '2.0', targetVersion: '2.0', openCount: 0, mixedVersionDays: 0, openGates: [] });
    expect(s1.gates).toEqual({ ethics: 'done', consent: 'n/a', training: 'done', systems: 'n/a' });
    expect(s2).toMatchObject({ cleared: false, runningVersion: '1.0', openCount: 2, mixedVersionDays: 7, openGates: ['training', 'systems'] });
    expect(s2.gates).toEqual({ ethics: 'done', consent: 'n/a', training: 'open', systems: 'open' });
    expect(s3.cleared).toBe(true);
    expect(s3.gates).toEqual({ ethics: 'n/a', consent: 'n/a', training: 'n/a', systems: 'n/a' });
  });

  it('mixedVersionDays is 0 without an approval date or before approval', () => {
    const planItems = [item('S01', 'ethics', false)];
    expect(computeReadiness({ ...base, planItems, amendmentApprovedAt: null })[0].mixedVersionDays).toBe(0);
    expect(computeReadiness({ ...base, planItems, amendmentApprovedAt: '2026-12-20' })[0].mixedVersionDays).toBe(0);
  });

  it('keeps the gate order stable', () => {
    expect(GATES).toEqual(['ethics', 'consent', 'training', 'systems']);
  });
});

describe('studySummary', () => {
  it('counts cleared sites and lists blocked ones', () => {
    const r = computeReadiness({ ...base, planItems: [item('S01', 'ethics', true), item('S02', 'consent', false)] });
    expect(studySummary(r)).toEqual({ clearedCount: 2, total: 3, sitesBlocked: [{ siteId: 'S02', openGates: ['consent'], openCount: 1 }] });
  });
  it('handles empty input', () => {
    expect(studySummary([])).toEqual({ clearedCount: 0, total: 0, sitesBlocked: [] });
  });
});
