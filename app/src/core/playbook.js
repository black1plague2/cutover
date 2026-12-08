// Default playbook and deterministic plan builder.
import { addDays, toIsoDate, formatVersion, collapse } from './util.js';

/**
 * @typedef {{id:string,class:string|string[],gate:'ethics'|'consent'|'training'|'systems',summary:string,role:string,dueOffsetDays:number,adminOnly?:boolean}} Template
 * @typedef {{templates:Template[]}} Playbook
 */

/** @type {Playbook} */
export const DEFAULT_PLAYBOOK = {
  templates: [
    { id: 'tpl-ethics', class: '*', gate: 'ethics', summary: 'Submit protocol {version} amendment to the ethics committee at {site}', role: 'Regulatory lead', dueOffsetDays: 14 },
    { id: 'tpl-icf-revise', class: 'consent', gate: 'consent', summary: 'Revise and approve the informed consent form for {version} at {site}', role: 'Regulatory lead', dueOffsetDays: 21 },
    { id: 'tpl-reconsent', class: 'consent', gate: 'consent', summary: 'Re-consent active participants on {version} at {site}', role: 'Site coordinator', dueOffsetDays: 35 },
    { id: 'tpl-training', class: ['eligibility', 'visit-schedule', 'procedure', 'safety-reporting'], gate: 'training', summary: 'Train {site} staff on protocol {version} changes', role: 'Clinical research associate', dueOffsetDays: 28 },
    { id: 'tpl-edc-calendar', class: ['visit-schedule', 'procedure'], gate: 'systems', summary: 'Update EDC and visit calendar for {version} at {site}', role: 'Data manager', dueOffsetDays: 28 },
    { id: 'tpl-manuals', class: 'procedure', gate: 'systems', summary: 'Update lab and pharmacy manuals for {version} at {site}', role: 'Lab and pharmacy lead', dueOffsetDays: 28 },
    { id: 'tpl-eligibility-checklist', class: 'eligibility', gate: 'systems', summary: 'Update screening and eligibility checklist for {version} at {site}', role: 'Data manager', dueOffsetDays: 28 },
    { id: 'tpl-safety-process', class: 'safety-reporting', gate: 'systems', summary: 'Update the safety reporting process and contact tree for {version} at {site}', role: 'Safety lead', dueOffsetDays: 21 },
    { id: 'tpl-file-note', class: 'administrative', gate: 'systems', summary: 'File administrative note for {version} at {site}', role: 'Trial administrator', dueOffsetDays: 30, adminOnly: true },
  ],
};

const matches = (tpl, cls) => tpl.class === '*' || (Array.isArray(tpl.class) ? tpl.class.includes(cls) : tpl.class === cls);

function cite(c) {
  const where = [c.section && `Section ${c.section}`, c.sectionTitle, c.location].filter(Boolean).join(', ');
  const before = c.before ? collapse(c.before) : '(none)';
  const after = c.after ? collapse(c.after) : '(none)';
  return `- ${where} [${c.class}]\n  Before: ${before}\n  After: ${after}`;
}

function fill(text, site, version) {
  return text.replace(/\{site\}/g, `${site.id} (${site.name})`).replace(/\{version\}/g, version);
}

/**
 * Build the proposed plan for an amendment.
 * Rules: non-administrative changes add the ethics task per site. A template triggered by
 * several changes yields one item per site citing all of them. If every change is
 * administrative, only templates flagged adminOnly (a file note) apply; no changes -> [].
 * @param {{amendment:{id:string,toVersion:string}, changes:object[], sites:{id:string,name:string}[], playbook?:Playbook, today:string|Date}} args
 */
export function buildPlan({ amendment, changes, sites, playbook = DEFAULT_PLAYBOOK, today }) {
  if (!changes?.length) return [];
  const version = formatVersion(amendment.toVersion);
  const base = toIsoDate(today);
  const substantive = changes.filter((c) => c.class !== 'administrative');
  const adminOnly = substantive.length === 0;
  const items = [];

  for (const site of sites) {
    for (const tpl of playbook.templates) {
      let triggers;
      if (adminOnly) {
        triggers = tpl.adminOnly ? changes : [];
      } else if (tpl.adminOnly) {
        triggers = [];
      } else {
        triggers = substantive.filter((c) => matches(tpl, c.class));
      }
      if (!triggers.length) continue;
      const summary = fill(tpl.summary, site, version);
      const description = [
        `${summary}.`,
        `Amendment ${amendment.id}, protocol ${version}. Triggered by ${triggers.length} change${triggers.length === 1 ? '' : 's'}:`,
        ...triggers.map(cite),
        'Proposed by Cutover as decision support; a person confirms before work starts.',
      ].join('\n');
      items.push({
        id: `${amendment.id}:${site.id}:${tpl.id}`,
        amendmentId: amendment.id,
        siteId: site.id,
        gate: tpl.gate,
        templateId: tpl.id,
        summary,
        description,
        role: tpl.role,
        dueDate: addDays(base, tpl.dueOffsetDays),
        issueKey: null,
        done: false,
        changeIds: triggers.map((c) => c.id),
      });
    }
  }
  return items;
}
