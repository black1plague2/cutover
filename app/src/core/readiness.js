// Per-site cutover readiness from plan items.
import { daysBetween, toIsoDate } from './util.js';

export const GATES = ['ethics', 'consent', 'training', 'systems'];

/**
 * @typedef {{siteId:string,siteName:string,runningVersion:string,targetVersion:string,cleared:boolean,gates:Object<string,'n/a'|'open'|'done'>,openGates:string[],openCount:number,mixedVersionDays:number}} SiteReadiness
 */

/**
 * mixedVersionDays is the days since amendment approval for a site that is not cleared, else 0
 * (the clearing date is not tracked, so a cleared site reports 0).
 * @returns {SiteReadiness[]} in the order of `sites`
 */
export function computeReadiness({ sites, planItems, fromVersion, toVersion, amendmentApprovedAt, today }) {
  const days = amendmentApprovedAt ? Math.max(0, daysBetween(toIsoDate(amendmentApprovedAt), toIsoDate(today))) : 0;
  return sites.map((site) => {
    const items = planItems.filter((p) => p.siteId === site.id);
    const gates = {};
    for (const g of GATES) {
      const gi = items.filter((p) => p.gate === g);
      gates[g] = gi.length === 0 ? 'n/a' : gi.every((p) => p.done) ? 'done' : 'open';
    }
    const openGates = GATES.filter((g) => gates[g] === 'open');
    const cleared = openGates.length === 0;
    return {
      siteId: site.id,
      siteName: site.name,
      runningVersion: cleared ? toVersion : fromVersion,
      targetVersion: toVersion,
      cleared,
      gates,
      openGates,
      openCount: items.filter((p) => !p.done).length,
      mixedVersionDays: cleared ? 0 : days,
    };
  });
}

/** @returns {{clearedCount:number,total:number,sitesBlocked:{siteId:string,openGates:string[],openCount:number}[]}} */
export function studySummary(readiness) {
  return {
    clearedCount: readiness.filter((r) => r.cleared).length,
    total: readiness.length,
    sitesBlocked: readiness
      .filter((r) => !r.cleared)
      .map((r) => ({ siteId: r.siteId, openGates: r.openGates, openCount: r.openCount })),
  };
}
