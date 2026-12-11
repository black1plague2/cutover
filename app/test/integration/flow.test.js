import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.mock('@forge/kvs', async () => (await import('./fakes.js')).kvsModule);
vi.mock('@forge/api', async () => (await import('./fakes.js')).apiModule);
vi.mock('@forge/events', async () => (await import('./fakes.js')).eventsModule);
vi.mock('@forge/resolver', async () => ({ default: (await import('./fakes.js')).FakeResolver }));

import { world, resetWorld, visitIssue, setDone } from './fakes.js';
import { resolverHandler, onPageUpdated, onIssueChanged, createIssuesConsumer, dailySync } from '../../src/index.js';

const ctx = (extra = {}) => ({ accountId: 'acct-1', extension: { project: { key: 'CARD' } }, ...extra });
const call = (functionKey, payload = {}, context = ctx()) => resolverHandler({ call: { functionKey, payload }, context });
const drainQueue = async () => {
  const events = world.queue.splice(0);
  for (const e of events) await createIssuesConsumer({ body: e.body });
  return events;
};
const textOf = (c) => JSON.stringify(c);

async function toApproved() {
  await call('loadSampleStudy', { spaceId: '100' });
  await call('publishSampleAmendment');
  const board = await call('approvePlan');
  await drainQueue();
  return board;
}

beforeEach(() => resetWorld());

describe('sample study -> amendment draft', () => {
  it('starts empty, loads the sample idempotently and seeds visit issues', async () => {
    expect((await call('getBoard')).state).toBe('empty');
    const b1 = await call('loadSampleStudy', { spaceId: '100' });
    expect(b1.state).toBe('tracking');
    expect(b1.study.sites).toHaveLength(4);
    expect(world.pages.size).toBe(1);
    expect(world.issues.size).toBe(5);
    expect(visitIssue('S02').labels).toEqual(['visit', 'site-s02', 'cutover-sample']);

    const b2 = await call('loadSampleStudy', { spaceId: '100' });
    expect(b2.state).toBe('tracking');
    expect(world.pages.size).toBe(1);
    expect(world.issues.size).toBe(5);
  });

  it('publishes v2 on the page and produces a draft with 6 changes and 32 tasks', async () => {
    await call('loadSampleStudy', { spaceId: '100' });
    const board = await call('publishSampleAmendment');
    expect(board.state).toBe('draft');
    expect([...world.pages.values()][0].versions).toHaveLength(2);
    expect(board.amendment).toMatchObject({ fromVersion: '1.0', toVersion: '2.0', status: 'draft' });
    expect(board.amendment.changes).toHaveLength(6);
    expect(board.amendment.changes.every((c) => c.ruleDescription)).toBe(true);
    expect(board.planItems).toHaveLength(32);
    expect(board.planPreview).toHaveLength(32);
    expect(board.readiness.every((r) => !r.cleared)).toBe(true);
    // second click does not stack another amendment
    expect((await call('publishSampleAmendment')).amendment.id).toBe(board.amendment.id);
    expect([...world.pages.values()][0].versions).toHaveLength(2);
  });

  it('ignores the real page trigger once the version was analysed, and untracked pages', async () => {
    await call('loadSampleStudy', { spaceId: '100' });
    const board = await call('publishSampleAmendment');
    const pageId = board.study.protocolPageId;
    const before = world.calls.length;
    await onPageUpdated({ content: { id: pageId, version: { number: 2 } } });
    await onPageUpdated({ content: { id: '999999', version: { number: 5 } } });
    expect(world.calls.length).toBe(before);
  });

  it('the page trigger alone creates the draft when a tracked page gets a new version', async () => {
    await call('loadSampleStudy', { spaceId: '100' });
    const study = (await call('getBoard')).study;
    const { PROTOCOL_V2 } = await import('../../src/core/sample.js');
    world.pages.get(study.protocolPageId).versions.push(PROTOCOL_V2);
    await onPageUpdated({ content: { id: study.protocolPageId, version: { number: 2 } } });
    const board = await call('getBoard');
    expect(board.state).toBe('draft');
    expect(board.amendment.changes).toHaveLength(6);
  });
});

describe('draft editing', () => {
  it('re-classes a change, rebuilds the plan and keeps manual task edits', async () => {
    await call('loadSampleStudy', { spaceId: '100' });
    const draft = await call('publishSampleAmendment');
    const admin = draft.amendment.changes.find((c) => c.class === 'administrative');
    const edited = await call('updatePlanItem', { id: draft.planItems[0].id, summary: 'Custom ethics task', dueDate: '2027-01-31' });
    expect(edited.planItems[0]).toMatchObject({ summary: 'Custom ethics task', dueDate: '2027-01-31' });

    const next = await call('setChangeClass', { changeId: admin.id, class: 'eligibility' });
    const changed = next.amendment.changes.find((c) => c.id === admin.id);
    expect(changed).toMatchObject({ class: 'eligibility', classSource: 'user' });
    expect(changed.ruleDescription).toBe('Class set by a person.');
    expect(next.planItems[0].summary).toBe('Custom ethics task');
    expect(next.planItems.some((p) => p.changeIds.includes(admin.id))).toBe(true);
  });

  it('rejects bad input with friendly errors', async () => {
    await call('loadSampleStudy', { spaceId: '100' });
    const draft = await call('publishSampleAmendment');
    expect((await call('setChangeClass', { changeId: draft.amendment.changes[0].id, class: 'nonsense' })).error.message).toMatch(/Class must be/);
    expect((await call('updatePlanItem', { id: draft.planItems[0].id, dueDate: 'tomorrow' })).error.message).toMatch(/due date/);
    expect((await call('updatePlanItem', { id: 'nope', summary: 'x' })).error.message).toMatch(/no longer exists/);
    expect((await call('savePlaybook', { templates: [{ id: 'a', class: 'x', gate: 'ethics', summary: 's', role: 'r', dueOffsetDays: 3 }] })).error.message).toMatch(/class must be/);
  });

  it('saves a valid playbook and rebuilds the draft', async () => {
    await call('loadSampleStudy', { spaceId: '100' });
    await call('publishSampleAmendment');
    const board = await call('savePlaybook', { templates: [{ id: 'only-ethics', class: '*', gate: 'ethics', summary: 'Ethics for {site} {version}', role: 'Lead', dueOffsetDays: 7 }] });
    expect(board.playbook.templates).toHaveLength(1);
    expect(board.planItems).toHaveLength(4);
  });
});

describe('approve -> queue -> consumer -> readiness', () => {
  it('queues 32 tasks in batches of 5 and the consumer stores issue keys', async () => {
    await call('loadSampleStudy', { spaceId: '100' });
    await call('publishSampleAmendment');
    const approved = await call('approvePlan');
    expect(approved.state).toBe('approved');
    // No personal data is stored: the approver's account ID is checked but not kept.
    expect(approved.amendment.approvedBy).toBeUndefined();
    expect(approved.amendment.approvedAt).toBeTruthy();
    expect(approved.queued).toBe(32);
    expect(world.queue).toHaveLength(7);
    expect(world.queue.every((e) => e.body.itemIds.length <= 5)).toBe(true);

    await drainQueue();
    const board = await call('getBoard');
    expect(board.planItems.every((p) => p.issueKey)).toBe(true);
    const tasks = [...world.issues.values()].filter((i) => i.labels.includes('cutover'));
    expect(tasks).toHaveLength(32);
    const t = tasks[0];
    expect(t.labels).toEqual(expect.arrayContaining(['cutover', 'cutover-gate-ethics', 'site-s01']));
    expect(t.labels.some((l) => l.startsWith('cutover-amend-'))).toBe(true);
    expect(t.fields.duedate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(textOf(t.fields.description)).toContain('Before:');
  });

  it('is idempotent when the consumer runs twice and resumable via a second approve click', async () => {
    await call('loadSampleStudy', { spaceId: '100' });
    await call('publishSampleAmendment');
    await call('approvePlan');
    const events = world.queue.slice();
    await drainQueue();
    for (const e of events) await createIssuesConsumer({ body: e.body });
    expect([...world.issues.values()].filter((i) => i.labels.includes('cutover'))).toHaveLength(32);
    const again = await call('approvePlan');
    expect(again.queued).toBe(0);
    expect(world.queue).toHaveLength(0);
  });

  it('keeps created keys and asks for a retry when Jira fails mid batch, without duplicates', async () => {
    await call('loadSampleStudy', { spaceId: '100' });
    await call('publishSampleAmendment');
    await call('approvePlan');
    world.failCreateAt = world.createCalls + 3;
    const first = world.queue[0];
    const out = await createIssuesConsumer({ body: first.body });
    expect(out.retryOptions.retryReason).toBe('FUNCTION_RETRY_REQUEST');
    expect((await call('getBoard')).planItems.filter((p) => p.issueKey)).toHaveLength(2);
    await createIssuesConsumer({ body: first.body });
    expect((await call('getBoard')).planItems.filter((p) => p.issueKey)).toHaveLength(5);
    expect([...world.issues.values()].filter((i) => i.labels.includes('cutover'))).toHaveLength(5);
  });

  it('flags every visit already booked at an uncleared site as soon as the plan is approved', async () => {
    await toApproved();
    for (const site of ['S01', 'S02', 'S03', 'S04']) {
      expect(visitIssue(site).props['cutover-gate']).toMatchObject({ blocked: true, siteId: site });
      expect(visitIssue(site).comments).toHaveLength(1);
    }
    await call('approvePlan'); // a second click resumes creation and must not flag twice
    await drainQueue();
    expect(visitIssue('S02').comments).toHaveLength(1);
  });

  it('marks a site cleared when its last task is done (trigger) and posts the cleared comment once', async () => {
    await toApproved();
    // visit issue at S01 is flagged while S01 is blocked
    await onIssueChanged({ issue: { key: visitIssue('S01').key } });
    expect(visitIssue('S01').comments).toHaveLength(1);
    expect(visitIssue('S01').props['cutover-gate']).toMatchObject({ blocked: true, siteId: 'S01' });

    const board = await call('getBoard');
    const s1 = board.planItems.filter((p) => p.siteId === 'S01');
    for (const p of s1) {
      setDone(p.issueKey);
      await onIssueChanged({ issue: { key: p.issueKey } });
    }
    const after = await call('getBoard');
    expect(after.readiness.find((r) => r.siteId === 'S01')).toMatchObject({ cleared: true, runningVersion: '2.0' });
    expect(after.readiness.find((r) => r.siteId === 'S02').cleared).toBe(false);
    expect(after.summary.clearedCount).toBe(1);

    expect(visitIssue('S01').comments).toHaveLength(2);
    expect(textOf(visitIssue('S01').comments[1])).toContain('now cleared');
    expect(visitIssue('S01').props['cutover-gate'].blocked).toBe(false);
    await onIssueChanged({ issue: { key: visitIssue('S01').key } });
    expect(visitIssue('S01').comments).toHaveLength(2);
  });

  it('refreshStatus picks up done tasks without triggers and clears flags', async () => {
    await toApproved();
    await onIssueChanged({ issue: { key: visitIssue('S03').key } });
    const board = await call('getBoard');
    for (const p of board.planItems.filter((x) => x.siteId === 'S03')) setDone(p.issueKey);
    const refreshed = await call('refreshStatus');
    expect(refreshed.readiness.find((r) => r.siteId === 'S03').cleared).toBe(true);
    expect(visitIssue('S03').comments).toHaveLength(2);
  });

  it('daily sync syncs done state and only touches visit gates of changed sites', async () => {
    await toApproved();
    const board = await call('getBoard');
    setDone(board.planItems[0].issueKey);
    const issuesBefore = world.issues.size;
    await dailySync();
    expect(world.issues.size).toBe(issuesBefore);
    const commented = [...world.issues.values()].filter((i) => i.comments.length > 0);
    expect(commented.every((i) => i.labels.includes('visit'))).toBe(true);
    expect((await call('getBoard')).planItems[0].done).toBe(true);
  });
});

describe('soft gate on visit issues', () => {
  it('flags a blocked visit once, names the open gates and ignores non-visit issues', async () => {
    await toApproved();
    const v = visitIssue('S02');
    await onIssueChanged({ issue: { key: v.key } });
    await onIssueChanged({ issue: { key: v.key } });
    await onIssueChanged({ issue: { key: v.key } });
    expect(v.comments).toHaveLength(1);
    const text = textOf(v.comments[0]);
    expect(text).toContain('S02');
    expect(text).toContain('ethics approval');
    expect(v.props['cutover-gate'].openGates).toEqual(['ethics', 'consent', 'training', 'systems']);
    const admin = [...world.issues.values()].find((i) => i.labels.includes('admin'));
    await onIssueChanged({ issue: { key: admin.key } });
    expect(admin.comments).toHaveLength(0);
  });

  it('does nothing before approval', async () => {
    await call('loadSampleStudy', { spaceId: '100' });
    await call('publishSampleAmendment');
    await onIssueChanged({ issue: { key: visitIssue('S02').key } });
    expect(visitIssue('S02').comments).toHaveLength(0);
  });
});

describe('issue panel and byline', () => {
  it('describes a cutover task with its change citations, a blocked visit, and ignores other issues', async () => {
    await toApproved();
    const board = await call('getBoard');
    const item = board.planItems.find((p) => p.templateId === 'tpl-reconsent' && p.siteId === 'S02');
    const task = await call('getIssueGate', {}, ctx({ extension: { issue: { key: item.issueKey } } }));
    expect(task).toMatchObject({ applies: true, kind: 'task', item: { gate: 'consent', siteId: 'S02' } });
    expect(task.changes[0]).toMatchObject({ section: '7' });
    expect(task.changes[0].after).toContain('re-consent');

    const visit = await call('getIssueGate', {}, ctx({ extension: { issue: { key: visitIssue('S02').key } } }));
    expect(visit).toMatchObject({ applies: true, kind: 'visit', blocked: true, siteId: 'S02', targetVersion: '2.0' });
    expect(visit.message).toContain('not cleared');
    expect(visit.blockingTasks).toHaveLength(8);
    expect(visit.blockingTasks[0]).toMatchObject({ issueKey: expect.any(String), gate: expect.any(String) });

    const admin = [...world.issues.values()].find((i) => i.labels.includes('admin'));
    expect(await call('getIssueGate', {}, ctx({ extension: { issue: { key: admin.key } } }))).toEqual({ applies: false });
  });

  it('reports page status for a tracked page and for an unknown one', async () => {
    await toApproved();
    const pageId = (await call('getBoard')).study.protocolPageId;
    const byline = (id) => call('getPageStatus', {}, { accountId: 'a', extension: { content: { id } } });
    expect(await byline(pageId)).toMatchObject({ tracked: true, projectKey: 'CARD', versionLabel: '2.0', amendmentState: 'approved', sitesTotal: 4, sitesCleared: 0, openGates: 16 });
    expect(await byline('424242')).toEqual({ tracked: false });
  });
});

describe('access and errors', () => {
  it('refuses when the user cannot see the project and never leaks internals', async () => {
    world.denied.add('CARD');
    const out = await call('getBoard');
    expect(out.error.message).toMatch(/access/);
    expect(JSON.stringify(out)).not.toMatch(/stack|at .*\.js/);
  });

  it('turns API failures into friendly messages', async () => {
    const out = await call('loadSampleStudy', { spaceId: 'abc' });
    expect(out.error.message).toMatch(/space/);
    const noCtx = await call('getBoard', {}, { accountId: 'a', extension: {} });
    expect(noCtx.error.message).toMatch(/project page/);
  });

  it('lists spaces and resets a study without touching Jira issues', async () => {
    expect((await call('listSpaces')).spaces).toEqual([{ id: '100', key: 'DOCS', name: 'Docs', type: 'global' }]);
    await toApproved();
    const issues = world.issues.size;
    const board = await call('resetStudy');
    expect(board.state).toBe('empty');
    expect(world.issues.size).toBe(issues);
    expect([...world.kv.keys()]).toEqual([]);
  });

  it('tracks a user page with default sites and analyses the latest version', async () => {
    const { PROTOCOL_V1, PROTOCOL_V2 } = await import('../../src/core/sample.js');
    world.pages.set('2001', { title: 'My protocol', spaceId: '100', versions: [PROTOCOL_V1] });
    const tracked = await call('trackPage', { pageId: '2001' });
    expect(tracked.state).toBe('tracking');
    expect(tracked.study.activeVersion).toBe('v1');
    expect((await call('analyseLatest')).error.message).toMatch(/only one version/);
    world.pages.get('2001').versions.push(PROTOCOL_V2);
    const board = await call('analyseLatest');
    expect(board.state).toBe('draft');
    expect(board.amendment).toMatchObject({ fromVersion: 'v1', toVersion: 'v2' });
  });
});

describe('a newer protocol version during an approved cutover', () => {
  const pushVersion = async (study, mutate) => {
    const page = world.pages.get(study.protocolPageId);
    const next = JSON.parse(JSON.stringify(page.versions.at(-1)));
    mutate(next);
    page.versions.push(next);
    await onPageUpdated({ content: { id: study.protocolPageId, version: { number: page.versions.length } } });
  };
  const editFirstText = (adf) => {
    const walk = (n) => {
      if (n.type === 'text' && /sponsor/i.test(n.text)) { n.text = n.text + ' Updated.'; return true; }
      return (n.content || []).some(walk);
    };
    walk(adf);
  };

  it('parks the new version instead of wiping the in-progress cutover', async () => {
    const approved = await toApproved();
    await pushVersion(approved.study, editFirstText);
    const board = await call('getBoard');
    expect(board.state).toBe('approved');
    expect(board.amendment.id).toBe(approved.amendment.id);
    expect(board.study.pendingPageVersion).toBe(3);
  });

  it('analyses the parked version when a person forces it', async () => {
    const approved = await toApproved();
    await pushVersion(approved.study, editFirstText);
    const board = await call('analyseLatest', { force: true });
    expect(board.state).toBe('draft');
    expect(board.amendment.fromPageVersion).toBe(2);
    expect(board.amendment.toPageVersion).toBe(3);
    expect(board.study.activeVersion).toBe('2.0');
    expect(board.study.pendingPageVersion).toBeUndefined();
  });
});

describe('review fixes (9 Dec)', () => {
  it('a reset-and-reload never reuses the previous run ids', async () => {
    const first = await toApproved();
    await call('resetStudy');
    await call('loadSampleStudy', { spaceId: '100' });
    const draft = await call('publishSampleAmendment');
    expect(draft.amendment.id).not.toBe(first.amendment.id);
    expect(draft.planItems.every((p) => !p.issueKey)).toBe(true);
  });

  it('a stale trigger write cannot erase issue keys stored by the consumer', async () => {
    await call('loadSampleStudy', { spaceId: '100' });
    await call('publishSampleAmendment');
    await call('approvePlan');
    const events = world.queue.splice(0);
    await createIssuesConsumer({ body: events[0].body });
    const created = [...world.issues.values()].filter((i) => i.labels.includes('cutover'));
    // trigger for the first created issue runs after the batch
    await onIssueChanged({ issue: { key: created[0].key } });
    const board = await call('getBoard');
    expect(board.planItems.filter((p) => p.issueKey)).toHaveLength(events[0].body.itemIds.length);
  });

  it('the byline hides project details from people who cannot open the project', async () => {
    const b = await call('loadSampleStudy', { spaceId: '100' });
    world.denied.add('CARD');
    const res = await resolverHandler({ call: { functionKey: 'getPageStatus', payload: {} }, context: { accountId: 'x', extension: { content: { id: b.study.protocolPageId } } } });
    expect(res).toEqual({ tracked: true, restricted: true });
  });
});

describe('security: browse-only users cannot change the study', () => {
  it('blocks approval and reset for a user who cannot create issues, but still shows the board', async () => {
    await call('loadSampleStudy', { spaceId: '100' });
    await call('publishSampleAmendment');
    world.readOnly.add('CARD');
    expect((await call('getBoard')).state).toBe('draft');
    expect((await call('approvePlan')).error.message).toMatch(/create issues/);
    expect((await call('resetStudy')).error.message).toMatch(/create issues/);
    expect(world.queue).toHaveLength(0);
  });
});
