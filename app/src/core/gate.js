// Soft gate for visit issues: is the site cleared for the target protocol version?
import { formatVersion } from './util.js';

const GATE_LABELS = { ethics: 'ethics approval', consent: 'consent', training: 'training', systems: 'systems' };
const SITE_LABEL = /^site-(.+)$/i;

/**
 * @param {{labels?:string[],summary?:string}} issue
 * @param {Object<string,object>|object[]} readinessBySite map by siteId, or an array of SiteReadiness
 * @returns {{applies:boolean,blocked:boolean,siteId:string|null,message:string,openGates:string[]}}
 */
export function evaluateVisit(issue, readinessBySite) {
  const labels = (issue?.labels || []).map((l) => String(l).trim());
  const isVisit = labels.some((l) => l.toLowerCase() === 'visit');
  const siteLabel = labels.map((l) => SITE_LABEL.exec(l)).find(Boolean);
  if (!isVisit || !siteLabel) return { applies: false, blocked: false, siteId: null, message: '', openGates: [] };

  const map = Array.isArray(readinessBySite)
    ? Object.fromEntries(readinessBySite.map((r) => [r.siteId, r]))
    : readinessBySite || {};
  const key = Object.keys(map).find((k) => k.toLowerCase() === siteLabel[1].toLowerCase());
  const siteId = key ?? siteLabel[1].toUpperCase();
  const r = key ? map[key] : null;
  if (!r || r.cleared) return { applies: true, blocked: false, siteId, message: '', openGates: [] };

  const openGates = r.openGates || Object.keys(r.gates || {}).filter((g) => r.gates[g] === 'open');
  const names = openGates.map((g) => GATE_LABELS[g] || g).join(', ');
  return {
    applies: true,
    blocked: true,
    siteId,
    message: `Site ${siteId} is not cleared for protocol ${formatVersion(r.targetVersion)}: ${names} open`,
    openGates,
  };
}
