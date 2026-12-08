// Queue consumer: creates Jira issues for plan items, 5 per event. Idempotent and retry safe:
// an item with an issueKey is skipped; before creating, one search finds issues created by an earlier attempt
// (each issue carries a cutover-item-<hash> label).
import { InvocationError, InvocationErrorCode } from '@forge/events';
import * as store from '../services/storage.js';
import * as engine from '../services/engine.js';
import * as jira from '../services/jira.js';

export async function createIssuesConsumer(event) {
  const { projectKey, amendmentId, itemIds } = event?.body || {};
  if (!projectKey || !amendmentId || !Array.isArray(itemIds)) return;
  const amendment = await store.getAmendment(projectKey);
  if (!amendment || amendment.id !== amendmentId || amendment.status !== 'approved') return;

  const wanted = new Set(itemIds);
  const todo = amendment.planItems.filter((p) => wanted.has(p.id) && !p.issueKey && !p.excluded);
  if (!todo.length) return;

  const created = new Map();
  let failure = null;
  try {
    const labelList = todo.map((p) => `"${engine.itemLabel(p.id)}"`).join(', ');
    const existing = await jira.searchIssues(`project = "${projectKey}" AND labels in (${labelList})`, { as: 'app' });
    const byLabel = new Map();
    for (const i of existing) for (const l of i.labels) byLabel.set(l, i.key);

    for (const item of todo) {
      const found = byLabel.get(engine.itemLabel(item.id));
      if (found) {
        created.set(item.id, found);
        continue;
      }
      const changes = amendment.changes.filter((c) => (item.changeIds || []).includes(c.id));
      const issue = await jira.createIssue({
        projectKey,
        summary: item.summary,
        description: jira.taskDescription(item, changes),
        dueDate: item.dueDate,
        labels: ['cutover', engine.gateLabel(item.gate), engine.siteLabel(item.siteId), engine.amendLabel(amendment.id), engine.itemLabel(item.id)],
        as: 'app',
      });
      created.set(item.id, issue.key);
    }
  } catch (e) {
    failure = e;
    console.error('cutover create issues failed', e?.status, e?.message);
  }

  if (created.size) {
    const latest = await store.getAmendment(projectKey); // re-read: concurrent batches
    if (latest && latest.id === amendmentId) {
      const planItems = latest.planItems.map((p) => (created.has(p.id) && !p.issueKey ? { ...p, issueKey: created.get(p.id) } : p));
      await store.savePlanItems(projectKey, amendmentId, planItems);
    }
  }
  if (failure) {
    if ((event.retryContext?.retryCount ?? 0) >= 3) return;
    return new InvocationError({ retryAfter: 30, retryReason: InvocationErrorCode.FUNCTION_RETRY_REQUEST });
  }
}
