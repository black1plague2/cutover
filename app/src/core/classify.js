// Rule-table classification of protocol changes. Deterministic; no model.

/** @typedef {'eligibility'|'visit-schedule'|'procedure'|'safety-reporting'|'consent'|'administrative'} ChangeClass */

export const CHANGE_CLASSES = ['eligibility', 'visit-schedule', 'procedure', 'safety-reporting', 'consent', 'administrative'];

function levenshtein(a, b) {
  if (a === b) return 0;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

const letters = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const digits = (s) => (s.match(/\d+/g) || []).join(',');
const body = (c) => `${c.before} ${c.after}`;

/**
 * Ordered rule list; the first match wins. Exported so the UI can show which rule fired.
 * @type {{id:string,class:ChangeClass,scope:'kind'|'edit'|'title'|'content',description:string,test:(c:object)=>boolean}[]}
 */
export const CLASSIFICATION_RULES = [
  {
    id: 'soa-structure-columns',
    class: 'visit-schedule',
    scope: 'kind',
    description: 'A visit column was added to or removed from the Schedule of Activities.',
    test: (c) => c.kind === 'soa-column-added' || c.kind === 'soa-column-removed',
  },
  {
    id: 'soa-procedure',
    class: 'procedure',
    scope: 'kind',
    description: 'A procedure was added, removed or moved in the Schedule of Activities.',
    test: (c) => c.kind === 'soa-cell' || c.kind === 'soa-row-added' || c.kind === 'soa-row-removed',
  },
  {
    id: 'typo-edit',
    class: 'administrative',
    scope: 'edit',
    description: 'A one letter edit with no numbers changed, so a typo fix.',
    test: (c) =>
      c.kind === 'text' &&
      c.before &&
      c.after &&
      letters(c.before).length >= 15 &&
      digits(c.before) === digits(c.after) &&
      levenshtein(letters(c.before), letters(c.after)) <= 1,
  },
  {
    id: 'title-eligibility',
    class: 'eligibility',
    scope: 'title',
    description: 'Section title mentions inclusion, exclusion or eligibility.',
    test: (c) => /inclusion|exclusion|eligib/i.test(c.sectionTitle),
  },
  {
    id: 'title-safety',
    class: 'safety-reporting',
    scope: 'title',
    description: 'Section title mentions safety, adverse events or pharmacovigilance.',
    test: (c) => /safety|adverse|\bsaes?\b|pharmacovigilance/i.test(c.sectionTitle),
  },
  {
    id: 'title-consent',
    class: 'consent',
    scope: 'title',
    description: 'Section title mentions informed consent or the ICF.',
    test: (c) => /consent|\bicf\b/i.test(c.sectionTitle),
  },
  {
    id: 'title-visit-schedule',
    class: 'visit-schedule',
    scope: 'title',
    description: 'Section title mentions visit windows, timing or the visit schedule.',
    test: (c) => /visit window|visit schedule|timing|\bwindows?\b/i.test(c.sectionTitle),
  },
  {
    id: 'title-administrative',
    class: 'administrative',
    scope: 'title',
    description: 'Section title mentions administrative information, contacts, sponsor or revision history.',
    test: (c) => /administrat|contact|sponsor|address|revision history|document history/i.test(c.sectionTitle),
  },
  {
    id: 'content-safety',
    class: 'safety-reporting',
    scope: 'content',
    description: 'Text mentions SAE, adverse events or a reporting deadline in hours.',
    test: (c) => /\bSAEs?\b|serious adverse|adverse (?:event|reaction)|\bSUSARs?\b|report(?:ing)? within \d+\s*hours?/i.test(body(c)),
  },
  {
    id: 'content-consent',
    class: 'consent',
    scope: 'content',
    description: 'Text mentions informed consent, the ICF or consenting again.',
    test: (c) => /informed consent|\bICF\b|re-?consent/i.test(body(c)),
  },
  {
    id: 'content-eligibility',
    class: 'eligibility',
    scope: 'content',
    description: 'Text mentions inclusion or exclusion criteria or eligibility.',
    test: (c) => /inclusion criteri|exclusion criteri|eligib/i.test(body(c)),
  },
  {
    id: 'content-visit-schedule',
    class: 'visit-schedule',
    scope: 'content',
    description: 'Text mentions a visit window in days, a visit timing or a study day.',
    test: (c) => /\u00b1|\+\/-|\bwindow\b|\bday \d+/i.test(body(c)),
  },
  {
    id: 'content-procedure',
    class: 'procedure',
    scope: 'content',
    description: 'Text mentions a clinical procedure or assessment.',
    test: (c) => /\b(?:ecg|mri|ct scan|blood draw|biopsy|assessment|procedure|laboratory|lab test|vital signs|sampling)\b/i.test(body(c)),
  },
  {
    id: 'content-administrative',
    class: 'administrative',
    scope: 'content',
    description: 'Text mentions phone, email, address or contact details.',
    test: (c) => /phone|telephone|e-?mail|\baddress\b|\bcontact\b|\bfax\b/i.test(body(c)),
  },
];

/** Used when no rule matches; conservative so a person reviews it. */
export const DEFAULT_RULE = {
  id: 'default-unmatched',
  class: 'procedure',
  scope: 'default',
  description: 'No rule matched; treated as a procedure change so a person reviews it.',
};

/** @returns {{class:ChangeClass, rule:string}} */
export function classifyChange(change) {
  for (const r of CLASSIFICATION_RULES) {
    if (r.test(change)) return { class: r.class, rule: r.id };
  }
  return { class: DEFAULT_RULE.class, rule: DEFAULT_RULE.id };
}

/** Returns copies of the changes with class, classSource and rule filled in. */
export function classifyChanges(changes) {
  return changes.map((c) => {
    const { class: cls, rule } = classifyChange(c);
    return { ...c, class: cls, classSource: 'rule', rule };
  });
}

export function getRule(id) {
  return CLASSIFICATION_RULES.find((r) => r.id === id) || (id === DEFAULT_RULE.id ? DEFAULT_RULE : null);
}
