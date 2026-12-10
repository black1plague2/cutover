// Rovo action handlers (also exposed as rovo:mcp tools). Signature: (payload, context).
// Read-only: nothing here writes to storage or Jira. Study = input projectKey, else the Jira project of the
// conversation (payload.context.jira.projectKey), else the most recent study. Inputs never grant access:
// the invoking user must be able to see the project in Jira.
import * as store from '../services/storage.js';
import * as engine from '../services/engine.js';
import * as jira from '../services/jira.js';
import { CHANGE_CLASSES } from '../core/classify.js';
import { studySummary } from '../core/readiness.js';
import { evaluateVisit } from '../core/gate.js';
import { daysBetween } from '../core/util.js';
import { isConsentError, todayIso } from '../services/common.js';

const NO_STUDY = {
  message: 'No Cutover study is set up. Open the Cutover page in your Jira project and load the sample study or link your protocol page, then ask again.',
};
const NOT_ALLOWED = { message: 'I could not confirm that you have access to that Jira project, so I cannot share its Cutover data.' };
const clip = (s, n = 600) => (s && s.length > n ? `${s.slice(0, n)}...` : s || '');

async function load(payload) {
  const wanted = String(payload?.projectKey || payload?.context?.jira?.projectKey || '').trim().toUpperCase() || null;
  // The model often guesses a key from the study name ("CARDIA2"). A key with no study falls back to the latest
  // study; the access check below still guards it and every answer names the study it is about.
  const study = (await engine.findStudy(wanted)) || (wanted ? await engine.findStudy(null) : null);
  if (!study) return { stop: NO_STUDY };
  let allowed = false;
  try {
    allowed = await jira.canAccessProject(study.projectKey);
  } catch (e) {
    if (isConsentError(e)) throw e;
    allowed = false;
  }
  if (!allowed) return { stop: NOT_ALLOWED };
  const amendment = await store.getAmendment(study.projectKey);
  return { study, amendment };
}

/** Wraps a handler: study loading, access check and a friendly failure that never leaks internals. */
const action = (fn) => async (payload) => {
  try {
    const ctx = await load(payload || {});
    if (ctx.stop) return ctx.stop;
    return await fn(ctx, payload || {});
  } catch (e) {
    if (isConsentError(e)) throw e;
    console.error('cutover rovo action failed', e?.status, e?.message);
    return { message: 'Cutover could not read its records right now. Try again in a moment.' };
  }
};

const noAmendment = (study) => ({
  study: study.name,
  message: `No protocol amendment has been analysed yet for ${study.name}. Edit and publish the protocol page, or use Analyse on the Cutover board.`,
});

const changeView = (c) => ({
  id: c.id,
  section: c.section,
  sectionTitle: c.sectionTitle,
  location: c.location || undefined,
  class: c.class,
  rule: c.ruleDescription,
  before: clip(c.before),
  after: clip(c.after),
});

export const actionListChanges = action(async ({ study, amendment }, payload) => {
  if (!amendment) return noAmendment(study);
  const filter = payload.changeClass ? String(payload.changeClass).toLowerCase() : null;
  if (filter && !CHANGE_CLASSES.includes(filter)) return { message: `Unknown change class. Use one of: ${CHANGE_CLASSES.join(', ')}.` };
  const decorated = engine.decorateChanges(amendment.changes, amendment.planItems);
  const changes = decorated.filter((c) => !filter || c.class === filter).map(changeView);
  return {
    study: study.name,
    amendmentStatus: amendment.status,
    fromVersion: amendment.fromVersion,
    toVersion: amendment.toVersion,
    changeCount: changes.length,
    changes,
  };
});

export const actionSiteReadiness = action(async ({ study, amendment }, payload) => {
  const readiness = engine.readinessFor(study, amendment);
  const siteId = payload.siteId ? String(payload.siteId).trim().toLowerCase() : null;
  const rows = readiness.filter((r) => !siteId || r.siteId.toLowerCase() === siteId);
  if (siteId && !rows.length) return { message: `No site ${payload.siteId} in this study. Sites: ${study.sites.map((s) => s.id).join(', ')}.` };
  const items = amendment?.planItems || [];
  return {
    study: study.name,
    amendmentStatus: amendment?.status || 'none',
    note: !amendment ? 'No amendment analysed; all sites run the current version.' : amendment.status === 'draft' ? 'The plan is not approved yet, so these gates are a preview.' : undefined,
    targetVersion: rows[0]?.targetVersion,
    summary: studySummary(readiness),
    sites: rows.map((r) => ({
      siteId: r.siteId,
      name: r.siteName,
      runningVersion: r.runningVersion,
      targetVersion: r.targetVersion,
      cleared: r.cleared,
      gates: r.gates,
      openGates: r.openGates,
      mixedVersionDays: r.mixedVersionDays,
      openTasks: items.filter((p) => p.siteId === r.siteId && !p.done && !p.excluded && p.issueKey).map((p) => p.issueKey),
    })),
  };
});

export const actionOpenGates = action(async ({ study, amendment }, payload) => {
  if (!amendment) return noAmendment(study);
  if (amendment.status !== 'approved') return { study: study.name, message: 'The plan is not approved yet, so no tasks exist. Use propose-plan to preview it.' };
  const siteId = payload.siteId ? String(payload.siteId).trim().toLowerCase() : null;
  const today = todayIso();
  const open = amendment.planItems
    .filter((p) => !p.done && (!siteId || p.siteId.toLowerCase() === siteId))
    .map((p) => ({ issueKey: p.issueKey || null, siteId: p.siteId, gate: p.gate, summary: p.summary, role: p.role, dueDate: p.dueDate, overdue: daysBetween(p.dueDate, today) > 0 }));
  return { study: study.name, targetVersion: amendment.toVersion, openCount: open.length, overdueCount: open.filter((o) => o.overdue).length, openTasks: open };
});

export const actionExplainChange = action(async ({ study, amendment }, payload) => {
  if (!amendment) return noAmendment(study);
  const id = String(payload.changeId || '').trim();
  if (!id) return { message: 'Provide a changeId from list-protocol-changes.' };
  const change = engine.decorateChanges(amendment.changes, amendment.planItems).find((c) => c.id === id);
  if (!change) return { message: `No change with id ${id} in the latest amendment.` };
  const tasks = amendment.planItems.filter((p) => !p.excluded && (p.changeIds || []).includes(id));
  return {
    study: study.name,
    fromVersion: amendment.fromVersion,
    toVersion: amendment.toVersion,
    change: { ...changeView(change), kind: change.kind, classSource: change.classSource },
    triggers: {
      gates: change.gates,
      taskCount: tasks.length,
      issueKeys: tasks.map((t) => t.issueKey).filter(Boolean),
      sites: [...new Set(tasks.map((t) => t.siteId))],
    },
  };
});

export const actionProposePlan = action(async ({ study, amendment }) => {
  if (!amendment) return noAmendment(study);
  const perSite = {};
  for (const p of amendment.planItems.filter((x) => !x.excluded)) {
    (perSite[p.siteId] ||= []).push({ gate: p.gate, summary: p.summary, role: p.role, dueDate: p.dueDate, issueKey: p.issueKey || undefined, done: p.done || undefined });
  }
  return {
    study: study.name,
    amendmentStatus: amendment.status,
    fromVersion: amendment.fromVersion,
    toVersion: amendment.toVersion,
    taskCount: Object.values(perSite).reduce((n, l) => n + l.length, 0),
    perSite,
    note:
      amendment.status === 'approved'
        ? 'This plan is already approved and its tasks exist in Jira.'
        : 'Preview only. Nothing has been created. A person must review and approve the plan on the Cutover board in Jira.',
  };
});

/** Visits booked at sites that are not yet cleared for the new version, read as the user. */
export const actionAffectedVisits = action(async ({ study, amendment }) => {
  if (!amendment) return noAmendment(study);
  if (amendment.status !== 'approved') return { study: study.name, message: 'The plan is not approved yet, so no visit is gated. Approve the plan on the Cutover board first.' };
  const readiness = engine.readinessFor(study, amendment);
  const visits = await jira.searchIssues(`project = "${study.projectKey}" AND labels = "visit"`, { fields: ['labels', 'status', 'summary'], as: 'user' });
  const affected = visits
    .map((v) => ({ v, gate: evaluateVisit(v, readiness) }))
    .filter(({ gate }) => gate.applies && gate.blocked)
    .map(({ v, gate }) => ({ issueKey: v.key, summary: v.summary, siteId: gate.siteId, blocked: true, openGates: gate.openGates, reason: gate.message }));
  return { study: study.name, targetVersion: amendment.toVersion, affectedCount: affected.length, visits: affected };
});

const NOT_POSTED = (message) => ({ posted: false, message });

/**
 * Posts one reminder comment, as the person asking, on an open Cutover task. Rovo asks the person to confirm before
 * it runs (actionVerb UPDATE). Only open tasks of this study qualify, and only for people who can create issues.
 */
export const actionChaseTask = action(async ({ study, amendment }, payload) => {
  const issueKey = String(payload.issueKey || '').trim().toUpperCase();
  if (!issueKey) return NOT_POSTED('Provide the issue key of an open Cutover task, for example from list-open-gates.');
  if (!amendment || amendment.status !== 'approved') return NOT_POSTED('There is no approved Cutover plan, so there are no tasks to chase.');
  const item = amendment.planItems.find((p) => p.issueKey === issueKey && !p.excluded);
  if (!item) return NOT_POSTED(`${issueKey} is not a Cutover task of ${study.name}. I only post reminders on its own tasks.`);
  if (item.done) return NOT_POSTED(`${issueKey} is already done, so there is nothing to chase.`);
  if (!(await jira.canEditProject(study.projectKey))) return NOT_POSTED('Only people who can create issues in this project can post Cutover reminders.');
  const today = todayIso();
  const late = daysBetween(item.dueDate, today);
  const due = late > 0 ? `It was due ${item.dueDate}, ${late} day${late === 1 ? '' : 's'} ago.` : `It is due ${item.dueDate}.`;
  const note = clip(String(payload.note || '').trim(), 300);
  const body = jira.adfDoc(
    jira.adfParagraph(jira.adfBold('Cutover reminder: '), `this task keeps site ${item.siteId} from running protocol v${amendment.toVersion} (${item.gate} gate). ${due}`),
    jira.adfParagraph('Please update the status, or change the due date if the plan has moved.'),
    ...(note ? [jira.adfParagraph(note)] : []),
  );
  await jira.addComment(issueKey, body, { as: 'user' });
  return { posted: true, issueKey, siteId: item.siteId, gate: item.gate, message: `Posted a reminder on ${issueKey}.` };
});
