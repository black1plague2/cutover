// One Resolver for the board, issue panel and byline. Every function returns plain JSON and never throws:
// failures come back as { error: { message } }. See docs/RESOLVERS.md for names, payloads and shapes.
import * as resolverModule from '@forge/resolver';
import { Queue } from '@forge/events';
import { PROTOCOL_V1, PROTOCOL_V2, SAMPLE_SITES, SAMPLE_STUDY, SAMPLE_VISIT_ISSUES } from '../core/sample.js';
import { evaluateVisit } from '../core/gate.js';
import { CHANGE_CLASSES } from '../core/classify.js';
import { GATES, studySummary } from '../core/readiness.js';
import { isConsentError, safe, UserError } from '../services/common.js';
import * as store from '../services/storage.js';
import * as confluence from '../services/confluence.js';
import * as jira from '../services/jira.js';
import * as engine from '../services/engine.js';

const QUEUE_KEY = 'cutover-create-issues';
const SAMPLE_TITLE = 'CARDIA-2 Protocol (fictional sample)';
// @forge/resolver is CommonJS; with "type": "module" the Forge bundler hands back the whole exports object as default.
const Resolver = resolverModule.default?.default ?? resolverModule.default;
const resolver = new Resolver();

/** Project key comes from the Forge context only (never from the payload), then access is checked as the user. */
function projectKeyFrom(req) {
  const ext = req.context?.extension || {};
  return ext.project?.key || (ext.issue?.key ? String(ext.issue.key).split('-')[0] : null);
}

function define(name, fn, { project = true, write = false } = {}) {
  resolver.define(
    name,
    safe(async (req) => {
      const pk = projectKeyFrom(req);
      if (project) {
        if (!pk) throw new UserError('Open Cutover from a Jira project page.');
        if (!(await jira.canAccessProject(pk))) throw new UserError('You do not have access to this Jira project.');
        if (write && !(await jira.canEditProject(pk))) throw new UserError('Only people who can create issues in this project can change its Cutover study.');
      }
      return fn({ pk, payload: req.payload || {}, ctx: req.context || {} });
    }),
  );
}

async function requireStudy(pk) {
  const study = await store.getStudy(pk);
  if (!study) throw new UserError('No study is set up in this project yet. Load the sample study or link a protocol page.');
  return study;
}
async function requireDraft(pk) {
  const study = await requireStudy(pk);
  const amendment = await store.getAmendment(pk);
  if (!amendment) throw new UserError('There is no amendment to review yet.');
  if (amendment.status !== 'draft') throw new UserError('This plan is already approved and can no longer be edited.');
  return { study, amendment };
}

// ---------- reads ----------
define('getBoard', ({ pk }) => engine.buildBoard(pk));

define('listSpaces', async () => ({ spaces: await confluence.listSpaces({ as: 'user' }) }));

// ---------- study setup ----------
async function seedVisitIssues(pk) {
  const existing = await jira.searchIssues(`project = "${pk}" AND labels = "cutover-sample"`, { as: 'user' });
  const have = new Set(existing.map((i) => i.summary));
  for (const v of SAMPLE_VISIT_ISSUES) {
    if (have.has(v.summary)) continue;
    await jira.createIssue({ projectKey: pk, summary: v.summary, labels: [...v.labels, 'cutover-sample'], as: 'user' });
  }
}

define('loadSampleStudy', async ({ pk, payload }) => {
  let study = await store.getStudy(pk);
  if (!study) {
    const spaceId = String(payload.spaceId || '');
    if (!/^\d+$/.test(spaceId)) throw new UserError('Choose a Confluence space for the sample protocol page.');
    let page;
    try {
      page = await confluence.createPage({ spaceId, title: SAMPLE_TITLE, adf: PROTOCOL_V1, as: 'user' });
    } catch (e) {
      if (e.status !== 400) throw e;
      page = await confluence.createPage({ spaceId, title: `${SAMPLE_TITLE} ${pk} ${Date.now().toString(36)}`, adf: PROTOCOL_V1, as: 'user' }); // title already used in the space
    }
    study = {
      id: SAMPLE_STUDY.id,
      name: SAMPLE_STUDY.name,
      projectKey: pk,
      protocolPageId: page.id,
      pageTitle: page.title,
      pageUrl: page.webui,
      spaceId,
      sites: SAMPLE_SITES,
      sample: true,
      activeVersion: '1.0',
      fromVersion: '1.0',
      toVersion: '1.0',
      currentPageVersion: page.versionNumber,
      createdAt: new Date().toISOString(),
    };
    await store.saveStudy(study);
    await store.indexPage(page.id, pk);
    await store.setLatestProjectKey(pk);
  }
  if (study.sample) await seedVisitIssues(pk);
  return engine.buildBoard(pk);
}, { write: true });

define('publishSampleAmendment', async ({ pk }) => {
  const study = await requireStudy(pk);
  if (!study.sample) throw new UserError('This action only works for the sample study.');
  const existing = await store.getAmendment(pk);
  if (existing) return engine.buildBoard(pk); // already published; do not stack a second amendment on the sample
  const cur = await confluence.getCurrentVersion(study.protocolPageId, { as: 'user' });
  let to = cur.versionNumber;
  if (to <= study.currentPageVersion) {
    const res = await confluence.updatePage({ pageId: study.protocolPageId, title: cur.title, adf: PROTOCOL_V2, currentVersion: cur.versionNumber, as: 'user' });
    to = res.versionNumber;
  }
  const from = await engine.pickFromVersion(study, to);
  await engine.analyse(study, { fromPageVersion: from, toPageVersion: to, as: 'user' });
  return engine.buildBoard(pk);
}, { write: true });

define('trackPage', async ({ pk, payload }) => {
  const pageId = String(payload.pageId || '').trim();
  if (!/^\d+$/.test(pageId)) throw new UserError('Enter the numeric id of the Confluence page (the number in its URL).');
  const other = await store.getProjectKeyForPage(pageId);
  if (other && other !== pk) throw new UserError(`That page is already tracked by project ${other}.`);
  if (await store.getStudy(pk)) throw new UserError('This project already tracks a study. Reset it first to link another page.');
  const page = await confluence.getPage(pageId, { as: 'user' });
  if (!page.adf) throw new UserError('Could not read that page.');
  const label = confluence.versionLabel({ title: page.title, adf: page.adf, pageVersion: page.versionNumber });
  const study = {
    id: pk.toLowerCase(),
    name: page.title,
    projectKey: pk,
    protocolPageId: pageId,
    pageTitle: page.title,
    pageUrl: page.webui,
    spaceId: page.spaceId,
    sites: validSites(payload.sites) || [1, 2, 3, 4].map((n) => ({ id: `S0${n}`, name: `Site 0${n}`, country: '' })),
    sample: false,
    activeVersion: label,
    fromVersion: label,
    toVersion: label,
    currentPageVersion: page.versionNumber,
    createdAt: new Date().toISOString(),
  };
  await store.saveStudy(study);
  await store.indexPage(pageId, pk);
  await store.setLatestProjectKey(pk);
  return engine.buildBoard(pk);
}, { write: true });

function validSites(sites) {
  if (!Array.isArray(sites) || !sites.length) return null;
  if (sites.length > 12) throw new UserError('Cutover supports up to 12 sites per study.');
  const seen = new Set();
  return sites.map((s) => {
    const id = String(s?.id || '').trim().toUpperCase();
    const name = String(s?.name || '').trim();
    if (!/^[A-Z0-9]{1,6}$/.test(id) || !name || name.length > 80 || seen.has(id)) throw new UserError('Each site needs a unique short id (letters and digits) and a name.');
    seen.add(id);
    return { id, name, country: String(s?.country || '').slice(0, 40) };
  });
}

define('saveSites', async ({ pk, payload }) => {
  const study = await requireStudy(pk);
  const sites = validSites(payload.sites);
  if (!sites) throw new UserError('Provide at least one site.');
  const amendment = await store.getAmendment(pk);
  if (amendment?.status === 'approved') throw new UserError('Sites cannot change after the plan is approved.');
  const next = { ...study, sites };
  await store.saveStudy(next);
  if (amendment) await engine.rebuildDraftPlan(next, amendment);
  return engine.buildBoard(pk);
}, { write: true });

define('analyseLatest', async ({ pk, payload }) => {
  const study = await requireStudy(pk);
  const cur = await confluence.getCurrentVersion(study.protocolPageId, { as: 'user' });
  if (cur.versionNumber < 2) throw new UserError('The protocol page has only one version. Publish an edit first, then analyse.');
  const from = await engine.pickFromVersion(study, cur.versionNumber);
  const res = await engine.analyse(study, { fromPageVersion: from, toPageVersion: cur.versionNumber, as: 'user', force: payload?.force === true });
  const board = await engine.buildBoard(pk);
  return { ...board, analysis: res.status };
}, { write: true });

define('resetStudy', async ({ pk }) => {
  const visits = await jira.searchIssues(`project = "${pk}" AND labels = "visit"`, { as: 'app' }).catch(() => []);
  for (const v of visits) await store.deleteFlag(v.key);
  await store.clearStudy(pk);
  return engine.buildBoard(pk);
}, { write: true });

// ---------- draft editing ----------
define('setChangeClass', async ({ pk, payload }) => {
  const { study, amendment } = await requireDraft(pk);
  if (!CHANGE_CLASSES.includes(payload.class)) throw new UserError(`Class must be one of: ${CHANGE_CLASSES.join(', ')}.`);
  const idx = amendment.changes.findIndex((c) => c.id === payload.changeId);
  if (idx < 0) throw new UserError('That change no longer exists. Reload the board.');
  const changes = amendment.changes.map((c, i) => (i === idx ? { ...c, class: payload.class, classSource: 'user', rule: 'user-override' } : c));
  await engine.rebuildDraftPlan(study, { ...amendment, changes });
  return engine.buildBoard(pk);
}, { write: true });

define('updatePlanItem', async ({ pk, payload }) => {
  const { amendment } = await requireDraft(pk);
  const item = amendment.planItems.find((p) => p.id === payload.id);
  if (!item) throw new UserError('That task no longer exists. Reload the board.');
  const patch = {};
  if (payload.summary !== undefined) {
    const s = String(payload.summary).trim();
    if (!s || s.length > 250) throw new UserError('The task summary must be 1 to 250 characters.');
    patch.summary = s;
  }
  if (payload.dueDate !== undefined) {
    const d = String(payload.dueDate);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || Number.isNaN(Date.parse(d))) throw new UserError('The due date must look like 2026-12-31.');
    patch.dueDate = d;
  }
  if (payload.excluded !== undefined) patch.excluded = Boolean(payload.excluded);
  const planItems = amendment.planItems.map((p) => (p.id === item.id ? { ...p, ...patch } : p));
  await store.savePlanItems(pk, amendment.id, planItems);
  return engine.buildBoard(pk);
}, { write: true });

const ID_RE = /^[a-z0-9_-]{1,40}$/i;
function validatePlaybook(templates) {
  if (!Array.isArray(templates) || !templates.length || templates.length > 30) throw new UserError('A playbook needs 1 to 30 task templates.');
  const ids = new Set();
  return templates.map((t, n) => {
    const row = `Template ${n + 1}`;
    if (!ID_RE.test(String(t?.id || '')) || ids.has(t.id)) throw new UserError(`${row}: needs a unique id (letters, digits, dash).`);
    ids.add(t.id);
    const classes = t.class === '*' ? '*' : Array.isArray(t.class) ? t.class : [t.class];
    if (classes !== '*' && (!classes.length || !classes.every((c) => CHANGE_CLASSES.includes(c)))) throw new UserError(`${row}: class must be * or one of ${CHANGE_CLASSES.join(', ')}.`);
    if (!GATES.includes(t.gate)) throw new UserError(`${row}: gate must be one of ${GATES.join(', ')}.`);
    const summary = String(t.summary || '').trim();
    const role = String(t.role || '').trim();
    if (!summary || summary.length > 200) throw new UserError(`${row}: summary must be 1 to 200 characters.`);
    if (!role || role.length > 80) throw new UserError(`${row}: role must be 1 to 80 characters.`);
    if (!Number.isInteger(t.dueOffsetDays) || t.dueOffsetDays < 0 || t.dueOffsetDays > 365) throw new UserError(`${row}: due offset must be a whole number of days from 0 to 365.`);
    return { id: t.id, class: classes === '*' ? '*' : Array.isArray(t.class) ? classes : classes[0], gate: t.gate, summary, role, dueOffsetDays: t.dueOffsetDays, ...(t.adminOnly ? { adminOnly: true } : {}) };
  });
}

define('savePlaybook', async ({ pk, payload }) => {
  const templates = validatePlaybook(payload.templates);
  await store.savePlaybook(pk, { templates });
  const study = await store.getStudy(pk);
  const amendment = study ? await store.getAmendment(pk) : null;
  if (amendment?.status === 'draft') await engine.rebuildDraftPlan(study, amendment); // approved plans keep their tasks
  return engine.buildBoard(pk);
}, { write: true });

// ---------- approval and status ----------
async function enqueue(pk, amendment) {
  const pending = amendment.planItems.filter((p) => !p.issueKey).map((p) => p.id);
  if (!pending.length) return 0;
  const events = engine.chunk(pending, engine.BATCH_SIZE).map((itemIds) => ({
    body: { projectKey: pk, amendmentId: amendment.id, itemIds },
    concurrency: { key: `plan-${pk}`, limit: 1 }, // batches write the plan one at a time
  }));
  const queue = new Queue({ key: QUEUE_KEY });
  for (const group of engine.chunk(events, 50)) await queue.push(group);
  return pending.length;
}

define('approvePlan', async ({ pk, ctx }) => {
  await requireStudy(pk);
  const amendment = await store.getAmendment(pk);
  if (!amendment) throw new UserError('There is no amendment to approve yet.');
  let approved = amendment;
  if (amendment.status === 'draft') {
    const planItems = amendment.planItems.filter((p) => !p.excluded);
    if (!planItems.length) throw new UserError('The plan has no tasks. Re-include a task or change the playbook first.');
    if (!ctx.accountId) throw new UserError('Could not tell who is approving. Reload and try again.');
    approved = { ...amendment, status: 'approved', approvedAt: new Date().toISOString(), approvedBy: ctx.accountId, planItems };
    await store.saveAmendment(pk, approved);
    // Visits already booked must show the gate now, not only after a site's tasks change.
    const study = await store.getStudy(pk);
    await engine.reconcileGates(study, engine.readinessFor(study, approved), study.sites.map((s) => s.id));
  }
  const queued = await enqueue(pk, approved); // on a second click this resumes creation for tasks without an issue
  const board = await engine.buildBoard(pk);
  return { ...board, queued };
}, { write: true });

define('refreshStatus', async ({ pk }) => {
  const study = await requireStudy(pk);
  const amendment = await store.getAmendment(pk);
  if (amendment?.status === 'approved') {
    const { amendment: next, changedSites } = await engine.syncFromJira(study, amendment);
    if (changedSites.length) await engine.reconcileGates(study, engine.readinessFor(study, next), changedSites);
  }
  return engine.buildBoard(pk);
});

// ---------- issue panel ----------
define(
  'getIssueGate',
  async ({ ctx }) => {
    const key = ctx.extension?.issue?.key;
    if (!key) return { applies: false };
    const issue = await jira.getIssue(key, { as: 'user' }); // as the user: no access, no answer
    const pk = issue.projectKey;
    const study = pk ? await store.getStudy(pk) : null;
    if (!study) return { applies: false };
    const amendment = await store.getAmendment(pk);
    const approved = amendment?.status === 'approved';
    const readiness = engine.readinessFor(study, approved ? amendment : null);

    if (issue.labels.includes('cutover') && amendment) {
      const item = amendment.planItems.find((p) => p.issueKey === key || issue.labels.includes(engine.itemLabel(p.id)));
      if (!item) return { applies: false };
      const changes = engine.decorateChanges(amendment.changes, amendment.planItems).filter((c) => (item.changeIds || []).includes(c.id));
      return {
        applies: true,
        kind: 'task',
        item: { id: item.id, summary: item.summary, gate: item.gate, siteId: item.siteId, role: item.role, dueDate: item.dueDate, done: item.done, issueKey: key },
        amendment: { id: amendment.id, fromVersion: amendment.fromVersion, toVersion: amendment.toVersion, status: amendment.status },
        changes: changes.map((c) => ({ id: c.id, kind: c.kind, section: c.section, sectionTitle: c.sectionTitle, location: c.location, class: c.class, ruleDescription: c.ruleDescription, before: c.before, after: c.after })),
        siteReadiness: readiness.find((r) => r.siteId === item.siteId) || null,
      };
    }
    const gate = evaluateVisit(issue, approved ? readiness : []);
    if (!gate.applies) return { applies: false };
    return {
      applies: true,
      kind: 'visit',
      blocked: gate.blocked,
      message: gate.message,
      siteId: gate.siteId,
      openGates: gate.openGates,
      targetVersion: amendment?.toVersion ?? study.activeVersion,
      siteReadiness: readiness.find((r) => r.siteId === gate.siteId) || null,
      amendmentApproved: approved,
      blockingTasks: approved
        ? amendment.planItems
            .filter((p) => p.siteId === gate.siteId && !p.done && !p.excluded && p.issueKey)
            .map((p) => ({ issueKey: p.issueKey, summary: p.summary, gate: p.gate, dueDate: p.dueDate }))
        : [],
    };
  },
  { project: false },
);

// ---------- Confluence byline ----------
define(
  'getPageStatus',
  async ({ ctx }) => {
    const pageId = ctx.extension?.content?.id;
    const pk = pageId ? await store.getProjectKeyForPage(pageId) : null;
    const study = pk ? await store.getStudy(pk) : null;
    if (!study) return { tracked: false };
    // Viewing the page is not enough: project details only for people who can see the Jira project.
    if (!(await jira.canAccessProject(pk).catch((e) => { if (isConsentError(e)) throw e; return false; }))) return { tracked: true, restricted: true };
    const amendment = await store.getAmendment(pk);
    const readiness = engine.readinessFor(study, amendment);
    const summary = studySummary(readiness);
    return {
      tracked: true,
      projectKey: pk,
      projectUrl: `/browse/${pk}`,
      studyName: study.name,
      versionLabel: study.toVersion || study.activeVersion,
      amendmentState: amendment ? amendment.status : 'none',
      changeCount: amendment?.changes?.length || 0,
      openGates: readiness.reduce((n, r) => n + r.openGates.length, 0),
      sitesCleared: summary.clearedCount,
      sitesTotal: summary.total,
    };
  },
  { project: false },
);

export const resolverHandler = resolver.getDefinitions();
export { QUEUE_KEY };
