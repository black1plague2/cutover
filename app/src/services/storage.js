// KVS repository. One place that knows every key.
//   study:<pk>                     Study (sites, protocolPageId, versions)
//   page:<pageId>                  projectKey
//   latest-study                   projectKey
//   amendment:<pk>:latest          Amendment (changes, status, approval); plan items live apart
//   plan:<pk>:<amendmentId>        PlanItem[] (can grow to ~100 items)
//   istate:<pk>:<amdId>:<itemHash> {issueKey, done} for one plan item. Kept apart so concurrent writers
//                                  (queue consumer, issue trigger, refresh) never overwrite each other's items.
//   playbook:<pk>                  Playbook (falls back to DEFAULT_PLAYBOOK)
//   flag:<issueKey>                gate comment already posted for a visit issue
import { kvs, WhereConditions } from '@forge/kvs';
import { DEFAULT_PLAYBOOK } from '../core/playbook.js';
import { hash32 } from '../core/util.js';

const k = {
  study: (pk) => `study:${pk}`,
  page: (id) => `page:${id}`,
  amendment: (pk) => `amendment:${pk}:latest`,
  plan: (pk, amdId) => `plan:${pk}:${amdId}`,
  itemStatePrefix: (pk, amdId) => `istate:${pk}:${amdId}:`,
  itemState: (pk, amdId, itemId) => `istate:${pk}:${amdId}:${hash32(itemId)}`,
  playbook: (pk) => `playbook:${pk}`,
  flag: (issueKey) => `flag:${issueKey}`,
};
const LATEST = 'latest-study';

export const getStudy = (pk) => kvs.get(k.study(pk));
export const saveStudy = (study) => kvs.set(k.study(study.projectKey), study);

export const getProjectKeyForPage = (pageId) => kvs.get(k.page(String(pageId)));
export const indexPage = (pageId, pk) => kvs.set(k.page(String(pageId)), pk);

export const getLatestProjectKey = () => kvs.get(LATEST);
export const setLatestProjectKey = (pk) => kvs.set(LATEST, pk);

/** @returns amendment with planItems merged in, or null */
export async function getAmendment(pk) {
  const a = await kvs.get(k.amendment(pk));
  if (!a) return null;
  const plan = (await kvs.get(k.plan(pk, a.id))) || [];
  const states = new Map((await listByPrefix(k.itemStatePrefix(pk, a.id))).map((r) => [r.value?.itemId, r.value]));
  const planItems = plan.map((p) => {
    const st = states.get(p.id);
    if (!st) return p;
    return { ...p, ...(st.issueKey ? { issueKey: st.issueKey } : {}), ...(typeof st.done === 'boolean' ? { done: st.done } : {}) };
  });
  return { ...a, planItems };
}

/** Records issueKey and/or done for one plan item without touching any other item. */
export async function setItemState(pk, amdId, itemId, patch) {
  const key = k.itemState(pk, amdId, itemId);
  const cur = (await kvs.get(key)) || { itemId };
  await kvs.set(key, { ...cur, ...patch, itemId });
}

async function listByPrefix(prefix) {
  const out = [];
  let cursor;
  do {
    let q = kvs.query().where('key', WhereConditions.beginsWith(prefix)).limit(100);
    if (cursor) q = q.cursor(cursor);
    const res = await q.getMany();
    out.push(...res.results);
    cursor = res.nextCursor;
  } while (cursor);
  return out;
}

export async function saveAmendment(pk, amendment) {
  const { planItems, ...rest } = amendment;
  if (planItems) await kvs.set(k.plan(pk, amendment.id), planItems);
  await kvs.set(k.amendment(pk), rest);
}

export async function savePlanItems(pk, amendmentId, planItems) {
  await kvs.set(k.plan(pk, amendmentId), planItems);
}

export async function getPlaybook(pk) {
  return (await kvs.get(k.playbook(pk))) || DEFAULT_PLAYBOOK;
}
export const savePlaybook = (pk, playbook) => kvs.set(k.playbook(pk), playbook);

export const getFlag = (issueKey) => kvs.get(k.flag(issueKey));
export const deleteFlag = (issueKey) => kvs.delete(k.flag(issueKey));

/** Atomically claims the flag; true only for the caller that created it. */
export async function claimFlag(issueKey, value) {
  try {
    await kvs.set(k.flag(issueKey), value, { keyPolicy: 'FAIL_IF_EXISTS' });
    return true;
  } catch (e) {
    if (await kvs.get(k.flag(issueKey))) return false;
    throw e;
  }
}
export const updateFlag = (issueKey, value) => kvs.set(k.flag(issueKey), value);

/** Deletes everything stored for a project (not Jira issues). Page index keys are cleared too. */
export async function clearStudy(pk) {
  const study = await getStudy(pk);
  const a = await kvs.get(k.amendment(pk));
  if (a) {
    await kvs.delete(k.plan(pk, a.id));
    for (const r of await listByPrefix(k.itemStatePrefix(pk, a.id))) await kvs.delete(r.key);
  }
  await kvs.delete(k.amendment(pk));
  await kvs.delete(k.playbook(pk));
  if (study?.protocolPageId) await kvs.delete(k.page(String(study.protocolPageId)));
  await kvs.delete(k.study(pk));
  if ((await kvs.get(LATEST)) === pk) await kvs.delete(LATEST);
  return study;
}

/** Lists study project keys via the kvs query API (used by the daily digest). */
export async function listProjectKeys() {
  const keys = [];
  let cursor;
  do {
    let q = kvs.query().where('key', WhereConditions.beginsWith('study:')).limit(50);
    if (cursor) q = q.cursor(cursor);
    const res = await q.getMany();
    for (const r of res.results) keys.push(String(r.key).slice('study:'.length));
    cursor = res.nextCursor;
  } while (cursor);
  return keys;
}
