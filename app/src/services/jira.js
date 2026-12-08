// Jira Cloud REST v3 wrapper. `as` is 'user' or 'app'.
import { asApp, asUser, route } from '@forge/api';
import { readJson, JSON_HEADERS } from './common.js';

const client = (as) => (as === 'user' ? asUser() : asApp());
const GET = { headers: { Accept: 'application/json' } };

// ---------- ADF helpers ----------
const txt = (text, marks) => (marks ? { type: 'text', text, marks } : { type: 'text', text });
export const adfParagraph = (...parts) => ({ type: 'paragraph', content: parts.map((p) => (typeof p === 'string' ? txt(p) : p)) });
export const adfDoc = (...content) => ({ version: 1, type: 'doc', content });
export const adfBold = (text) => txt(text, [{ type: 'strong' }]);
const adfBullets = (items) => ({
  type: 'bulletList',
  content: items.map((i) => ({ type: 'listItem', content: [adfParagraph(i)] })),
});
export const adfFromText = (text) =>
  adfDoc(...String(text).split(/\n+/).filter(Boolean).map((l) => adfParagraph(l)));
export { adfBullets };

/** Description for a cutover task, built from a plan item and the changes that triggered it. */
export function taskDescription(item, changes) {
  const nodes = [adfParagraph(adfBold(item.summary))];
  nodes.push(adfParagraph(`Gate: ${item.gate}. Site: ${item.siteId}. Owner role: ${item.role}. Due: ${item.dueDate}.`));
  nodes.push(adfParagraph('Triggered by these protocol changes:'));
  for (const c of changes) {
    const where = [c.section && `Section ${c.section}`, c.sectionTitle, c.location].filter(Boolean).join(', ');
    nodes.push(adfParagraph(adfBold(`${where} [${c.class}]`)));
    nodes.push(adfBullets([`Before: ${c.before || '(none)'}`, `After: ${c.after || '(none)'}`]));
  }
  nodes.push(adfParagraph('Proposed by Cutover as decision support. A person approved this plan.'));
  return adfDoc(...nodes);
}

// ---------- access ----------
/** True if the calling user can see the project. Never trust the caller's claim; ask Jira as the user. */
export async function canAccessProject(projectKey) {
  const res = await asUser().requestJira(route`/rest/api/3/project/${projectKey}`, GET);
  return res.ok;
}

/**
 * True if the calling user may create issues in the project. Cutover's writes (tasks, comments) run as the app,
 * so every change a person starts from the UI must first pass this check: browse access alone is not enough.
 */
export async function canEditProject(projectKey) {
  const res = await asUser().requestJira(route`/rest/api/3/mypermissions?projectKey=${projectKey}&permissions=CREATE_ISSUES`, GET);
  if (!res.ok) return false;
  const data = await res.json();
  return data?.permissions?.CREATE_ISSUES?.havePermission === true;
}

// ---------- issue types ----------
const typeCache = new Map();
export async function pickIssueType(projectKey, { as = 'app' } = {}) {
  if (typeCache.has(projectKey)) return typeCache.get(projectKey);
  const data = await readJson(await client(as).requestJira(route`/rest/api/3/issue/createmeta/${projectKey}/issuetypes`, GET), 'Jira issue types');
  const types = data?.issueTypes || data?.values || [];
  // Task, then Story, then any standard (non-epic, non-subtask) type.
  const standard = types.filter((t) => !t.subtask && !/^epic$/i.test(t.name) && (t.hierarchyLevel ?? 0) === 0);
  const pick = standard.find((t) => /^task$/i.test(t.name)) || standard.find((t) => /^story$/i.test(t.name)) || standard[0];
  if (!pick) throw Object.assign(new Error('no issue type'), { status: 400 });
  typeCache.set(projectKey, pick.id);
  return pick.id;
}

// ---------- issues ----------
export const cleanLabel = (s) => String(s).toLowerCase().replace(/[^a-z0-9_-]+/g, '-');

/**
 * Creates an issue. dueDate is best effort: if the project's screen rejects it the issue is created without it.
 * @returns {{id,key}}
 */
export async function createIssue({ projectKey, summary, description, labels = [], dueDate, as = 'app' }) {
  const issuetype = { id: await pickIssueType(projectKey, { as }) };
  const fields = { project: { key: projectKey }, summary: summary.slice(0, 250), issuetype, labels: labels.map(cleanLabel) };
  if (description) fields.description = description;
  const post = (f) => client(as).requestJira(route`/rest/api/3/issue`, { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify({ fields: f }) });
  let res = await post(dueDate ? { ...fields, duedate: dueDate } : fields);
  if (!res.ok && dueDate && res.status === 400) res = await post(fields);
  const out = await readJson(res, 'Jira create issue');
  return { id: out.id, key: out.key };
}

/** Enhanced JQL search (POST /search/jql), following nextPageToken up to `maxPages`. */
export async function searchIssues(jql, { fields = ['labels', 'status', 'summary'], as = 'app', maxPages = 5 } = {}) {
  const issues = [];
  let nextPageToken;
  for (let i = 0; i < maxPages; i++) {
    const body = { jql, fields, maxResults: 100, ...(nextPageToken ? { nextPageToken } : {}) };
    const res = await readJson(await client(as).requestJira(route`/rest/api/3/search/jql`, { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(body) }), 'Jira search');
    issues.push(...(res?.issues || []));
    nextPageToken = res?.nextPageToken;
    if (!nextPageToken || res?.isLast) break;
  }
  return issues.map(normalizeIssue);
}

export function normalizeIssue(i) {
  const f = i.fields || {};
  return {
    key: i.key,
    id: i.id,
    summary: f.summary || '',
    labels: f.labels || [],
    statusCategory: f.status?.statusCategory?.key || null,
    statusName: f.status?.name || null,
    projectKey: f.project?.key || (i.key ? String(i.key).split('-')[0] : null),
  };
}

export async function getIssue(issueKey, { as = 'app' } = {}) {
  const res = await readJson(await client(as).requestJira(route`/rest/api/3/issue/${issueKey}?fields=labels,status,summary,project`, GET), 'Jira get issue');
  return normalizeIssue(res);
}

export async function addComment(issueKey, adfBody, { as = 'app' } = {}) {
  await readJson(await client(as).requestJira(route`/rest/api/3/issue/${issueKey}/comment`, { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify({ body: adfBody }) }), 'Jira add comment');
}

export async function setIssueProperty(issueKey, key, value, { as = 'app' } = {}) {
  const res = await client(as).requestJira(route`/rest/api/3/issue/${issueKey}/properties/${key}`, { method: 'PUT', headers: JSON_HEADERS, body: JSON.stringify(value) });
  if (!res.ok) await readJson(res, 'Jira set issue property');
}
