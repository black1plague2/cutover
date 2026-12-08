import { describe, it, expect } from 'vitest';
import { evaluateVisit } from '../src/core/gate.js';
import { computeReadiness } from '../src/core/readiness.js';

const sites = [{ id: 'S01', name: 'Boston' }, { id: 'S02', name: 'Madrid' }];
const readiness = computeReadiness({
  sites, fromVersion: '1.0', toVersion: '2.0', amendmentApprovedAt: '2026-12-01', today: '2026-12-08',
  planItems: [
    { siteId: 'S01', gate: 'ethics', done: true },
    { siteId: 'S02', gate: 'ethics', done: false },
    { siteId: 'S02', gate: 'training', done: false },
    { siteId: 'S02', gate: 'systems', done: true },
  ],
});
const bySite = Object.fromEntries(readiness.map((r) => [r.siteId, r]));

describe('evaluateVisit', () => {
  it('blocks a visit at a site that is not cleared and names the open gates', () => {
    expect(evaluateVisit({ labels: ['visit', 'site-s02'], summary: 'Visit 3' }, bySite)).toEqual({
      applies: true,
      blocked: true,
      siteId: 'S02',
      message: 'Site S02 is not cleared for protocol v2.0: ethics approval, training open',
      openGates: ['ethics', 'training'],
    });
  });

  it('does not block a cleared site', () => {
    expect(evaluateVisit({ labels: ['Visit', 'SITE-S01'] }, bySite)).toEqual({ applies: true, blocked: false, siteId: 'S01', message: '', openGates: [] });
  });

  it('does not apply without both labels', () => {
    const none = { applies: false, blocked: false, siteId: null, message: '', openGates: [] };
    expect(evaluateVisit({ labels: ['visit'] }, bySite)).toEqual(none);
    expect(evaluateVisit({ labels: ['site-s02'] }, bySite)).toEqual(none);
    expect(evaluateVisit({}, bySite)).toEqual(none);
    expect(evaluateVisit(undefined, bySite)).toEqual(none);
  });

  it('accepts an array of readiness and tolerates unknown sites', () => {
    expect(evaluateVisit({ labels: ['visit', 'site-s02'] }, readiness).blocked).toBe(true);
    expect(evaluateVisit({ labels: ['visit', 'site-s09'] }, bySite)).toMatchObject({ applies: true, blocked: false, siteId: 'S09' });
    expect(evaluateVisit({ labels: ['visit', 'site-s09'] })).toMatchObject({ applies: true, blocked: false });
  });

  it('derives open gates from the gate map and tolerates unknown gate names', () => {
    const r = { siteId: 'S05', cleared: false, targetVersion: 'v3', gates: { ethics: 'open', weird: 'open', consent: 'done' } };
    const out = evaluateVisit({ labels: ['visit', 'site-S05'] }, { S05: r });
    expect(out.message).toBe('Site S05 is not cleared for protocol v3: ethics approval, weird open');
  });
});
