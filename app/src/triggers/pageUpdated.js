// avi:confluence:updated:page. Cheap exit for pages we do not track (one KVS read).
import * as store from '../services/storage.js';
import * as engine from '../services/engine.js';

export async function onPageUpdated(event) {
  const pageId = event?.content?.id ?? event?.page?.id;
  if (!pageId) return;
  const pk = await store.getProjectKeyForPage(pageId);
  if (!pk) return;
  const study = await store.getStudy(pk);
  if (!study) return;
  const toVersion = event?.content?.version?.number ?? event?.page?.version?.number;
  if (!toVersion) return;
  if (study.currentPageVersion && toVersion <= study.currentPageVersion) return; // already analysed (for example by the sample button)
  try {
    const from = await engine.pickFromVersion(study, toVersion);
    const res = await engine.analyse(study, { fromPageVersion: from, toPageVersion: toVersion, as: 'app' });
    console.log(`cutover: page ${pageId} v${toVersion} -> ${res.status}`);
  } catch (e) {
    console.error('cutover page trigger failed', e?.status, e?.message);
  }
}
