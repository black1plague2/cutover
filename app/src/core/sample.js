// Fictional sample study "CARDIA-2". Everything here is made up: no real drug, site,
// sponsor or participant data. Protocol v1.0 and v2.0 are ADF documents.

const t = (text, marks) => (marks ? { type: 'text', text, marks } : { type: 'text', text });
const p = (...inline) => ({ type: 'paragraph', content: inline.map((x) => (typeof x === 'string' ? t(x) : x)) });
const h = (level, text) => ({ type: 'heading', attrs: { level }, content: [t(text)] });
const ul = (...items) => ({ type: 'bulletList', content: items.map((i) => ({ type: 'listItem', content: [p(i)] })) });
const cell = (type, text) => ({ type, content: [p(text)] });
const table = (header, rows) => ({
  type: 'table',
  content: [
    { type: 'tableRow', content: header.map((x) => cell('tableHeader', x)) },
    ...rows.map((r) => ({ type: 'tableRow', content: r.map((x, i) => cell(i === 0 ? 'tableHeader' : 'tableCell', x)) })),
  ],
});
const doc = (...content) => ({ version: 1, type: 'doc', content });

const SOA_HEADER = ['Procedure', 'Screening', 'Visit 1', 'Visit 2', 'Visit 3', 'Visit 4', 'Visit 5'];

function protocol({ ecgVisit3, visit4Window, extraExclusion, sae, reconsent, phone }) {
  return doc(
    h(1, 'CARDIA-2 Protocol (fictional sample, no real data)'),
    h(2, '1 Synopsis'),
    p('CARDIA-2 is a fictional phase II study of the fictional drug CARDIX in adults with stable heart failure. This document is a made-up sample.'),
    h(2, '2 Objectives'),
    p('The primary objective is to compare change in six-minute walk distance at Week 12 between CARDIX and placebo.'),
    h(2, '3 Study Design'),
    p('A randomised, double-blind, placebo-controlled study with a screening visit and five treatment visits over 12 weeks.'),
    h(2, '4 Eligibility'),
    p('Participants must meet all inclusion criteria and none of the exclusion criteria.'),
    h(3, '4.1 Inclusion Criteria'),
    ul('Age 18 to 80 years.', 'Stable heart failure for at least 3 months.', 'Able to provide written informed consent.'),
    h(3, '4.2 Exclusion Criteria'),
    ul('Recent myocardial infarction within 90 days.', 'Pregnancy or breastfeeding.', ...(extraExclusion ? [extraExclusion] : [])),
    h(2, '5 Schedule of Activities'),
    p('Procedures are performed at the visits marked X.'),
    table(SOA_HEADER, [
      ['Informed consent', 'X', '', '', '', '', ''],
      ['Physical examination', 'X', 'X', '', '', '', 'X'],
      ['Vital signs', 'X', 'X', 'X', 'X', 'X', 'X'],
      ['Blood sample', 'X', 'X', '', 'X', '', 'X'],
      ['ECG', 'X', '', '', ecgVisit3 ? 'X' : '', '', 'X'],
      ['Study drug dispensing', '', 'X', 'X', 'X', 'X', ''],
    ]),
    h(3, '5.1 Visit Windows'),
    p('Visit 1 takes place on Day 1.'),
    p('Visit 2 takes place on Day 14 \u00b13 days.'),
    p('Visit 3 takes place on Day 28 \u00b13 days.'),
    p(`Visit 4 takes place on Day 56 ${visit4Window}.`),
    p('Visit 5 takes place on Day 84 \u00b13 days.'),
    h(2, '6 Safety Reporting'),
    p('Non-serious adverse events are recorded in the case report form at each visit.'),
    p(`Investigators must report every serious adverse event (SAE) to the sponsor within ${sae} hours of becoming aware of it.`),
    h(2, '7 Informed Consent'),
    p('Written informed consent is obtained from each participant before any study procedure.'),
    ...(reconsent ? [p(reconsent)] : []),
    h(2, '8 Administrative Information'),
    p(`Sponsor: Fictional Pharma Ltd (made-up). Medical monitor phone: ${phone}.`),
  );
}

export const PROTOCOL_V1 = protocol({
  ecgVisit3: false,
  visit4Window: '\u00b13 days',
  extraExclusion: null,
  sae: 72,
  reconsent: null,
  phone: '+1 555 0100 100',
});

export const PROTOCOL_V2 = protocol({
  ecgVisit3: true,
  visit4Window: '\u00b11 day',
  extraExclusion: 'QTc interval above 470 ms at screening.',
  sae: 24,
  reconsent: 'Participants already enrolled must re-consent to the revised form because an ECG is added at Visit 3.',
  phone: '+1 555 0100 200',
});

export const SAMPLE_STUDY = {
  id: 'cardia-2',
  name: 'CARDIA-2 (fictional)',
  projectKey: 'CARD',
  fromVersion: '1.0',
  toVersion: '2.0',
  amendmentId: 'amd-cardia-2-v2',
  amendmentApprovedAt: '2026-12-01',
};

/** Fictional sites. */
export const SAMPLE_SITES = [
  { id: 'S01', name: 'Boston (fictional site)', country: 'US' },
  { id: 'S02', name: 'Madrid (fictional site)', country: 'ES' },
  { id: 'S03', name: 'Melbourne (fictional site)', country: 'AU' },
  { id: 'S04', name: 'Pune (fictional site)', country: 'IN' },
];

/** Visit issues to seed in the study project; no participant data. */
export const SAMPLE_VISIT_ISSUES = [
  { summary: 'Visit 3 at S01 Boston (fictional)', labels: ['visit', 'site-s01'] },
  { summary: 'Visit 3 at S02 Madrid (fictional)', labels: ['visit', 'site-s02'] },
  { summary: 'Visit 2 at S03 Melbourne (fictional)', labels: ['visit', 'site-s03'] },
  { summary: 'Visit 4 at S04 Pune (fictional)', labels: ['visit', 'site-s04'] },
  { summary: 'Update monitoring plan (not a visit)', labels: ['admin'] },
];
