// Scheduled trigger. Quiet by design: recomputes readiness from Jira for approved studies and stores the result.
import * as store from '../services/storage.js';
import * as engine from '../services/engine.js';

export async function dailySync() {
  const keys = await store.listProjectKeys();
  for (const pk of keys) {
    try {
      const study = await store.getStudy(pk);
      const amendment = study ? await store.getAmendment(pk) : null;
      if (amendment?.status !== 'approved') continue;
      const { amendment: next, changedSites } = await engine.syncFromJira(study, amendment);
      const readiness = engine.readinessFor(study, next);
      if (changedSites.length) await engine.reconcileGates(study, readiness, changedSites);
      await store.saveStudy({ ...study, lastSync: { at: new Date().toISOString(), cleared: readiness.filter((r) => r.cleared).length, total: readiness.length } });
    } catch (e) {
      console.error('cutover daily sync failed for', pk, e?.status, e?.message);
    }
  }
}
