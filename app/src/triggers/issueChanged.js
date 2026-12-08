// avi:jira:created:issue and avi:jira:updated:issue.
//  - cutover task changed: sync done state, recompute readiness, clear flags on visit issues of newly cleared sites
//  - visit issue created/updated: evaluate the soft gate
// Event payloads are only used for the issue key; labels and status are re-read from Jira.
import * as store from '../services/storage.js';
import * as engine from '../services/engine.js';
import * as jira from '../services/jira.js';

export async function onIssueChanged(event) {
  const key = event?.issue?.key;
  if (!key) return;
  const pk = key.split('-')[0];
  const study = await store.getStudy(pk);
  if (!study) return; // not a Cutover project
  const amendment = await store.getAmendment(pk);
  if (!amendment || amendment.status !== 'approved') return; // gates only apply after approval

  try {
    const issue = await jira.getIssue(key, { as: 'app' });
    const labels = issue.labels.map((l) => l.toLowerCase());
    let current = amendment;
    const readiness = () => engine.readinessFor(study, current);

    if (labels.includes('cutover')) {
      const item = current.planItems.find((p) => p.issueKey === key || labels.includes(engine.itemLabel(p.id)));
      if (!item) return;
      const done = issue.statusCategory === 'done';
      if (item.done === done && item.issueKey) return; // nothing changed (for example a comment event)
      await store.setItemState(pk, current.id, item.id, { done, issueKey: item.issueKey || key });
      const planItems = current.planItems.map((p) => (p.id === item.id ? { ...p, done, issueKey: item.issueKey || key } : p));
      current = { ...current, planItems };
      if (item.done !== done) await engine.reconcileGates(study, readiness(), [item.siteId]);
      return;
    }

    if (labels.includes('visit')) await engine.applyGate(issue, readiness());
  } catch (e) {
    console.error('cutover issue trigger failed', e?.status, e?.message);
  }
}
