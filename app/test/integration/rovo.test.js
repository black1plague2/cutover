import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.mock('@forge/kvs', async () => (await import('./fakes.js')).kvsModule);
vi.mock('@forge/api', async () => (await import('./fakes.js')).apiModule);
vi.mock('@forge/events', async () => (await import('./fakes.js')).eventsModule);
vi.mock('@forge/resolver', async () => ({ default: (await import('./fakes.js')).FakeResolver }));

import { world, resetWorld, setDone } from './fakes.js';
import { resolverHandler, createIssuesConsumer, actionListChanges, actionSiteReadiness, actionOpenGates, actionExplainChange, actionProposePlan } from '../../src/index.js';

const ctx = { accountId: 'acct-1', extension: { project: { key: 'CARD' } } };
const call = (functionKey, payload = {}) => resolverHandler({ call: { functionKey, payload }, context: ctx });
const snapshot = () => JSON.stringify([...world.kv.entries()]);

beforeEach(() => resetWorld());

describe('rovo actions without a study', () => {
  it('answers with a setup message instead of failing', async () => {
    for (const fn of [actionListChanges, actionSiteReadiness, actionOpenGates, actionExplainChange, actionProposePlan]) {
      const out = await fn({ changeId: 'x' });
      expect(out.message).toMatch(/No Cutover study is set up/);
    }
  });
});

describe('rovo actions with a study', () => {
  async function seed(approve) {
    await call('loadSampleStudy', { spaceId: '100' });
    await call('publishSampleAmendment');
    if (approve) {
      await call('approvePlan');
      for (const e of world.queue.splice(0)) await createIssuesConsumer({ body: e.body });
    }
  }

  it('lists and filters changes, resolving the study from the Jira context or the latest study', async () => {
    await seed(false);
    const all = await actionListChanges({});
    expect(all).toMatchObject({ amendmentStatus: 'draft', fromVersion: '1.0', toVersion: '2.0', changeCount: 6 });
    const viaContext = await actionListChanges({ context: { jira: { projectKey: 'CARD' } }, changeClass: 'consent' });
    expect(viaContext.changeCount).toBe(1);
    expect(viaContext.changes[0].after).toContain('re-consent');
    expect((await actionListChanges({ changeClass: 'bogus' })).message).toMatch(/Unknown change class/);
    // A guessed key with no study (the model builds 'CARDIA2' from the page name) falls back to the latest study.
    expect((await actionListChanges({ projectKey: 'CARDIA2' })).changeCount).toBe(6);
  });

  it('explains one change with the gates and sites it triggers', async () => {
    await seed(true);
    const { changes } = await actionListChanges({});
    const consent = changes.find((c) => c.class === 'consent');
    const out = await actionExplainChange({ changeId: consent.id });
    expect(out.change.rule).toBeTruthy();
    expect(out.triggers.gates).toEqual(['ethics', 'consent']);
    expect(out.triggers.sites).toHaveLength(4);
    expect(out.triggers.issueKeys.length).toBe(out.triggers.taskCount);
    expect((await actionExplainChange({ changeId: 'chg-zzz' })).message).toMatch(/No change with id/);
    expect((await actionExplainChange({})).message).toMatch(/Provide a changeId/);
  });

  it('reports site readiness that matches the board, for all sites or one', async () => {
    await seed(true);
    const board = await call('getBoard');
    for (const p of board.planItems.filter((x) => x.siteId === 'S01')) setDone(p.issueKey);
    await call('refreshStatus');
    const all = await actionSiteReadiness({});
    expect(all.summary.clearedCount).toBe(1);
    expect(all.sites.find((s) => s.siteId === 'S01')).toMatchObject({ cleared: true, runningVersion: '2.0' });
    const s2 = await actionSiteReadiness({ siteId: 's02' });
    expect(s2.sites).toHaveLength(1);
    expect(s2.sites[0]).toMatchObject({ cleared: false, runningVersion: '1.0' });
    expect(s2.sites[0].openTasks.length).toBeGreaterThan(0);
    expect((await actionSiteReadiness({ siteId: 'S99' })).message).toMatch(/No site S99/);
  });

  it('lists open gates only after approval', async () => {
    await seed(false);
    expect((await actionOpenGates({})).message).toMatch(/not approved/);
    await call('approvePlan');
    for (const e of world.queue.splice(0)) await createIssuesConsumer({ body: e.body });
    const out = await actionOpenGates({ siteId: 'S04' });
    expect(out.openCount).toBe(8);
    expect(out.openTasks.every((t) => t.siteId === 'S04' && t.issueKey)).toBe(true);
  });

  it('propose-plan is read only', async () => {
    await seed(false);
    const before = snapshot();
    const callsBefore = world.calls.filter((c) => c.method !== 'GET' && c.path !== '/rest/api/3/search/jql').length;
    const out = await actionProposePlan({});
    expect(out.taskCount).toBe(32);
    expect(Object.keys(out.perSite)).toEqual(['S01', 'S02', 'S03', 'S04']);
    expect(out.note).toMatch(/Nothing has been created/);
    expect(snapshot()).toBe(before);
    expect(world.queue).toHaveLength(0);
    expect(world.calls.filter((c) => c.method !== 'GET' && c.path !== '/rest/api/3/search/jql').length).toBe(callsBefore);
  });

  it('does not share a project the user cannot see', async () => {
    await seed(false);
    world.denied.add('CARD');
    for (const out of [await actionListChanges({ projectKey: 'CARD' }), await actionSiteReadiness({}), await actionProposePlan({})]) {
      expect(out.message).toMatch(/could not confirm/);
      expect(JSON.stringify(out)).not.toContain('CARDIX');
    }
  });
});
