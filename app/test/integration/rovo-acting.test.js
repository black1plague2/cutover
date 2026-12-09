import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.mock('@forge/kvs', async () => (await import('./fakes.js')).kvsModule);
vi.mock('@forge/api', async () => (await import('./fakes.js')).apiModule);
vi.mock('@forge/events', async () => (await import('./fakes.js')).eventsModule);
vi.mock('@forge/resolver', async () => ({ default: (await import('./fakes.js')).FakeResolver }));

import { world, resetWorld, setDone, commentText } from './fakes.js';
import { resolverHandler, createIssuesConsumer, actionAffectedVisits, actionChaseTask } from '../../src/index.js';

const ctx = { accountId: 'acct-1', extension: { project: { key: 'CARD' } } };
const call = (functionKey, payload = {}) => resolverHandler({ call: { functionKey, payload }, context: ctx });

beforeEach(() => resetWorld());

async function seed(approve = true) {
  await call('loadSampleStudy', { spaceId: '100' });
  await call('publishSampleAmendment');
  if (approve) {
    await call('approvePlan');
    for (const e of world.queue.splice(0)) await createIssuesConsumer({ body: e.body });
  }
}

const tasksFor = (siteId) => [...world.issues.values()].filter((i) => i.labels.includes('cutover') && i.labels.includes(`site-${siteId.toLowerCase()}`));

describe('list-affected-visits', () => {
  it('lists every visit booked at a site that is not cleared, with what blocks it', async () => {
    await seed();
    const out = await actionAffectedVisits({});
    expect(out.affectedCount).toBe(4);
    expect(out.visits.every((v) => v.blocked && v.openGates.length > 0 && v.issueKey)).toBe(true);
  });

  it('drops a visit once its site is cleared', async () => {
    await seed();
    for (const t of tasksFor('S01')) setDone(t.key);
    await call('refreshStatus');
    const out = await actionAffectedVisits({});
    expect(out.affectedCount).toBe(3);
    expect(out.visits.map((v) => v.siteId)).not.toContain('S01');
  });

  it('says nothing is gated before the plan is approved', async () => {
    await seed(false);
    expect((await actionAffectedVisits({})).message).toMatch(/not approved/);
  });

  it('reads visits as the user', async () => {
    await seed();
    world.calls.length = 0;
    await actionAffectedVisits({});
    const searches = world.calls.filter((c) => c.path === '/rest/api/3/search/jql');
    expect(searches.length).toBeGreaterThan(0);
    expect(searches.every((c) => c.as === 'user')).toBe(true);
  });
});

describe('chase-task', () => {
  it('posts one reminder comment as the user on an open Cutover task', async () => {
    await seed();
    const task = tasksFor('S02')[0];
    world.calls.length = 0;
    const out = await actionChaseTask({ issueKey: task.key, note: 'Ethics meets on Friday' });
    expect(out.posted).toBe(true);
    expect(world.issues.get(task.key).comments).toHaveLength(1);
    const text = commentText(world.issues.get(task.key).comments[0]);
    expect(text).toContain('S02');
    expect(text).toContain('Ethics meets on Friday');
    const post = world.calls.find((c) => c.method === 'POST' && c.path.endsWith('/comment'));
    expect(post.as).toBe('user');
  });

  it('refuses issues that are not open Cutover tasks of the study', async () => {
    await seed();
    const visit = [...world.issues.values()].find((i) => i.labels.includes('visit'));
    expect((await actionChaseTask({ issueKey: visit.key })).posted).toBe(false);
    expect((await actionChaseTask({ issueKey: 'OTHER-1' })).posted).toBe(false);
    expect((await actionChaseTask({})).posted).toBe(false);
    const done = tasksFor('S03')[0];
    setDone(done.key);
    await call('refreshStatus');
    expect((await actionChaseTask({ issueKey: done.key })).posted).toBe(false);
    expect([...world.issues.values()].every((i) => i.comments.length === 0 || i.labels.includes('visit'))).toBe(true);
  });

  it('refuses people who cannot create issues in the project', async () => {
    await seed();
    world.readOnly.add('CARD');
    const task = tasksFor('S01')[0];
    const out = await actionChaseTask({ issueKey: task.key });
    expect(out.posted).toBe(false);
    expect(world.issues.get(task.key).comments).toHaveLength(0);
  });
});
