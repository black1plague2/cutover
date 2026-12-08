// Orchestration shared by resolvers, triggers, consumers and Rovo actions.
// All product logic comes from ../core; this file only wires it to storage and the Atlassian APIs.
import { diffProtocol } from '../core/diff.js';
import { classifyChanges, CHANGE_CLASSES, getRule } from '../core/classify.js';
import { buildPlan } from '../core/playbook.js';
import { computeReadiness, studySummary, GATES } from '../core/readiness.js';
import { evaluateVisit } from '../core/gate.js';
import { hash32 } from '../core/util.js';
import * as store from './storage.js';
import * as confluence from './confluence.js';
import * as jira from './jira.js';
import { UserError, todayIso } from './common.js';

// ---------- labels ----------
export const itemLabel = (itemId) => `cutover-item-${hash32(itemId)}`;
export const amendLabel = (amdId) => `cutover-amend-${hash32(amdId)}`;
export const gateLabel = (gate) => `cutover-gate-${gate}`;
export const siteLabel = (siteId) => `site-${String(siteId).toLowerCase()}`;

// ---------- study resolution ----------
/** Study for an explicit project key, else the most recent one. Returns null when none exists. */
export async function findStudy(projectKey) {
  const pk = projectKey || (await store.getLatestProjectKey());
  if (!pk) return null;
  return (await store.getStudy(pk)) || null;
}

// ---------- readiness ----------
export function readinessFor(study, amendment) {
  const items = (amendment?.planItems || []).filter((p) => !p.excluded);
  const base = study.activeVersion;
  return computeReadiness({
    sites: study.sites,
    planItems: items,
    fromVersion: amendment?.fromVersion ?? base,
    toVersion: amendment?.toVersion ?? base,
    amendmentApprovedAt: amendment?.status === 'approved' ? amendment.approvedAt : undefined,
    today: todayIso(),
  });
}

/** Rule text and triggered gates, so UI and agent can explain each change. */
export function decorateChanges(changes, planItems = []) {
  return changes.map((c) => {
    const rule = getRule(c.rule);
    const touching = planItems.filter((p) => !p.excluded && (p.changeIds || []).includes(c.id));
    const gates = GATES.filter((g) => touching.some((p) => p.gate === g));
    return {
      ...c,
      ruleDescription: c.classSource === 'user' ? 'Class set by a person.' : rule?.description || '',
      gates,
      taskCount: touching.length,
    };
  });
}

export async function buildBoard(projectKey) {
  const study = await store.getStudy(projectKey);
  if (!study) {
    return { state: 'empty', study: null, amendment: null, planItems: [], planPreview: [], readiness: [], summary: null, playbook: await store.getPlaybook(projectKey), classes: CHANGE_CLASSES, gates: GATES };
  }
  const amendment = await store.getAmendment(projectKey);
  const readiness = readinessFor(study, amendment);
  const state = !amendment ? 'tracking' : amendment.status === 'approved' ? 'approved' : 'draft';
  const planItems = amendment?.planItems || [];
  const { planItems: _drop, changes, ...amdMeta } = amendment || {};
  return {
    state,
    study,
    amendment: amendment ? { ...amdMeta, changes: decorateChanges(changes || [], planItems) } : null,
    planItems,
    planPreview: state === 'draft' ? planItems : [],
    readiness,
    summary: studySummary(readiness),
    playbook: await store.getPlaybook(projectKey),
    classes: CHANGE_CLASSES,
    gates: GATES,
  };
}

// ---------- analysis ----------
// Unique per study instance (page + creation time), so a reset-and-reload never reuses an earlier run's ids or Jira tasks.
export const amendmentIdFor = (study, toPageVersion) =>
  `amd-${study.projectKey.toLowerCase()}-${hash32(`${study.protocolPageId}|${study.createdAt || ''}`)}-v${toPageVersion}`;

/** Merge edits a person made to a draft (class, plan item text/date/exclusion) into a rebuilt one. */
function carryOverEdits(prev, changes) {
  const userClass = new Map((prev?.changes || []).filter((c) => c.classSource === 'user').map((c) => [c.id, c]));
  const mergedChanges = changes.map((c) => (userClass.has(c.id) ? { ...c, class: userClass.get(c.id).class, classSource: 'user', rule: 'user-override' } : c));
  return { mergedChanges };
}

function mergeItemEdits(prevItems, items) {
  const prev = new Map((prevItems || []).map((p) => [p.id, p]));
  return items.map((it) => {
    const old = prev.get(it.id);
    if (!old) return it;
    return { ...it, summary: old.summary, dueDate: old.dueDate, ...(old.excluded ? { excluded: true } : {}) };
  });
}

/**
 * Diffs two versions of the study's protocol page and stores a draft amendment.
 * Idempotent: the same page versions give the same amendment id; an approved amendment is never overwritten.
 * @returns {{status:'created'|'unchanged'|'no-changes'|'already-approved', amendment?:object}}
 */
export async function analyse(study, { fromPageVersion, toPageVersion, as = 'app', force = false }) {
  const pk = study.projectKey;
  const existing = await store.getAmendment(pk);
  const id = amendmentIdFor(study, toPageVersion);
  if (existing?.id === id && existing.status === 'approved') return { status: 'already-approved', amendment: existing };

  // A newer protocol version must not wipe a cutover that is still in progress.
  // Park it until every site is cleared, unless a person explicitly asks to analyse now.
  const replacingApproved = existing?.status === 'approved' && existing.id !== id;
  if (replacingApproved && !force && !readinessFor(study, existing).every((r) => r.cleared)) {
    await store.saveStudy({ ...study, pendingPageVersion: toPageVersion });
    return { status: 'pending-behind-approved' };
  }

  const [oldP, newP] = await Promise.all([
    confluence.getPage(study.protocolPageId, { version: fromPageVersion, as }),
    confluence.getPage(study.protocolPageId, { version: toPageVersion, as }),
  ]);
  if (!oldP.adf || !newP.adf) throw new UserError('Could not read the protocol page content. Check that the page is accessible.');

  const fromVersion = confluence.versionLabel({ title: oldP.title, adf: oldP.adf, pageVersion: fromPageVersion, sample: study.sample });
  const toVersion = confluence.versionLabel({ title: newP.title, adf: newP.adf, pageVersion: toPageVersion, sample: study.sample });

  const rawChanges = classifyChanges(diffProtocol(oldP.adf, newP.adf));
  const prevDraft = existing?.status === 'draft' ? existing : null;
  const { mergedChanges } = carryOverEdits(prevDraft, rawChanges);

  const next = {
    ...study,
    currentPageVersion: toPageVersion,
    pageTitle: newP.title,
    pendingPageVersion: undefined,
    ...(replacingApproved ? { activeVersion: existing.toVersion } : {}),
  };
  if (!mergedChanges.length) {
    await store.saveStudy(next);
    return { status: 'no-changes' };
  }

  const playbook = await store.getPlaybook(pk);
  const amendment = { id, studyId: study.id, fromVersion, toVersion, fromPageVersion, toPageVersion, status: 'draft', createdAt: new Date().toISOString() };
  let planItems = buildPlan({ amendment, changes: mergedChanges, sites: study.sites, playbook, today: todayIso() });
  if (prevDraft?.id === id) planItems = mergeItemEdits(prevDraft.planItems, planItems);

  await store.saveAmendment(pk, { ...amendment, changes: mergedChanges, planItems });
  await store.saveStudy({ ...next, fromVersion, toVersion });
  await store.setLatestProjectKey(pk);
  return { status: 'created', amendment: { ...amendment, changes: mergedChanges, planItems } };
}

/** Which page version to diff from: the open draft's start, else the last version we analysed. */
export async function pickFromVersion(study, toPageVersion) {
  const existing = await store.getAmendment(study.projectKey);
  let from = existing?.status === 'draft' ? existing.fromPageVersion : study.currentPageVersion;
  if (!from || from >= toPageVersion) from = toPageVersion - 1;
  return from;
}

/** Rebuild the plan of a draft after a class or playbook change, keeping a person's edits. */
export async function rebuildDraftPlan(study, amendment) {
  const playbook = await store.getPlaybook(study.projectKey);
  const fresh = buildPlan({ amendment, changes: amendment.changes, sites: study.sites, playbook, today: todayIso() });
  const planItems = mergeItemEdits(amendment.planItems, fresh);
  const next = { ...amendment, planItems };
  await store.saveAmendment(study.projectKey, next);
  return next;
}

// ---------- issue creation queue ----------
export const BATCH_SIZE = 5;
export function chunk(arr, n) {
  const out = [];
  for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n));
  return out;
}

// ---------- gates on visit issues ----------
const GATE_NAMES = { ethics: 'ethics approval', consent: 'consent', training: 'training', systems: 'systems' };

function gateComment(gate) {
  return jira.adfDoc(
    jira.adfParagraph(jira.adfBold('Cutover gate: '), gate.message),
    jira.adfParagraph('Open gates: ' + gate.openGates.map((g) => GATE_NAMES[g] || g).join(', ') + '. This is a flag, not a block; the study team decides how to proceed.'),
  );
}

/**
 * Soft gate for one visit issue. Posts at most one "blocked" comment per episode and one "cleared" comment after it.
 * @returns {'blocked-flagged'|'already-flagged'|'cleared'|'noop'}
 */
export async function applyGate(issue, readiness) {
  const gate = evaluateVisit(issue, readiness);
  if (!gate.applies) return 'noop';
  const flag = await store.getFlag(issue.key);
  if (gate.blocked) {
    if (flag?.blocked) return 'already-flagged';
    const value = { blocked: true, siteId: gate.siteId, openGates: gate.openGates, at: new Date().toISOString() };
    if (!flag) {
      if (!(await store.claimFlag(issue.key, value))) return 'already-flagged';
    } else {
      await store.updateFlag(issue.key, value);
    }
    await jira.addComment(issue.key, gateComment(gate));
    await jira.setIssueProperty(issue.key, 'cutover-gate', { blocked: true, siteId: gate.siteId, openGates: gate.openGates, message: gate.message });
    return 'blocked-flagged';
  }
  if (flag?.blocked) {
    await store.updateFlag(issue.key, { blocked: false, siteId: gate.siteId, at: new Date().toISOString() });
    await jira.addComment(issue.key, jira.adfDoc(jira.adfParagraph(jira.adfBold('Cutover gate: '), `Site ${gate.siteId} is now cleared for the new protocol version.`)));
    await jira.setIssueProperty(issue.key, 'cutover-gate', { blocked: false, siteId: gate.siteId });
    return 'cleared';
  }
  return 'noop';
}

/** After readiness changes, re-evaluate visit issues of the given sites (so "Site now cleared" is posted). */
export async function reconcileGates(study, readiness, siteIds) {
  let changed = 0;
  for (const siteId of siteIds) {
    const issues = await jira.searchIssues(`project = "${study.projectKey}" AND labels = "visit" AND labels = "${siteLabel(siteId)}"`, { as: 'app' });
    for (const issue of issues) {
      const r = await applyGate(issue, readiness);
      if (r === 'cleared' || r === 'blocked-flagged') changed++;
    }
  }
  return changed;
}

// ---------- status sync from Jira ----------
/**
 * Marks plan items done from the status category of their issues and repairs missing issueKeys through the item label.
 * @returns {{amendment:object, changedSites:string[]}}
 */
export async function syncFromJira(study, amendment, { as = 'app' } = {}) {
  const issues = await jira.searchIssues(`project = "${study.projectKey}" AND labels = "cutover"`, { as });
  const byKey = new Map(issues.map((i) => [i.key, i]));
  const byLabel = new Map();
  for (const i of issues) for (const l of i.labels) if (l.startsWith('cutover-item-')) byLabel.set(l, i);
  const changedSites = new Set();
  const planItems = amendment.planItems.map((p) => {
    const issue = (p.issueKey && byKey.get(p.issueKey)) || byLabel.get(itemLabel(p.id));
    if (!issue) return p;
    const done = issue.statusCategory === 'done';
    const issueKey = p.issueKey || issue.key;
    if (p.done === done && p.issueKey === issueKey) return p;
    if (p.done !== done) changedSites.add(p.siteId);
    return { ...p, issueKey, done };
  });
  const next = { ...amendment, planItems };
  for (let i = 0; i < planItems.length; i++) {
    const p = planItems[i];
    if (p !== amendment.planItems[i]) await store.setItemState(study.projectKey, amendment.id, p.id, { issueKey: p.issueKey, done: p.done });
  }
  return { amendment: next, changedSites: [...changedSites] };
}

export { CHANGE_CLASSES, GATES };
