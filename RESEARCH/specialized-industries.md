# Research: Apps for Specialized Industries (healthcare first; finance, manufacturing, automotive short)

Date 8 Dec 2026. [S] = only seen in a search snippet. GitHub data from GitHub search API, 8 Dec 2026 (0 stars unless stated). Vendor claims are unverified.

Hard constraint to remember: the Teamwork Graph connector doc says do not store "regulated financial or health data, or GDPR special-category data" ([module doc](https://developer.atlassian.com/platform/forge/manifest-reference/modules/teamwork-graph-connector/)), and the SaaSJet guide warns clinicians paste patient identifiers into free-text Jira fields ([guide](https://saasjet.com/blog/time-in-status-transforms-clinical-operations/) [S]). Anything healthcare should be PHI-free by design (device, department, protocol, severity metadata only).

## 1. HEALTHCARE / LIFE SCIENCES

### 1.1 Existing products (Marketplace + vendors)
| Area | Product | What it does | Notes | Link |
|---|---|---|---|---|
| Med-device QMS | Ketryx Lifecycle Management for Jira (and Connector) | Traceability across requirements, risks, tests, code; IEC 62304/14971/13485 workflows; Part 11 signatures; release gating | 12 reviews 5/5, 290 installs per snippet; v2.0.0 Apr 2026 | [S](https://marketplace.atlassian.com/apps/1228398/ketryx-lifecycle-management-for-jira) |
| Med-device | Greenlight Guru Jira integration | JQL-selected Jira issues become view-only design controls; DHF and traceability matrices generated in Greenlight; comment/status written back | External eQMS, Jira stays authoring side | [vendor blog](https://www.greenlight.guru/blog/design-controls-from-jira) [S] |
| Med-device | Medtech Compliance Tracker | On ticket create, auto-generates compliance sub-tasks tied to IEC 62304 clauses and safety classes; 8 standards | | [S](https://marketplace.atlassian.com/apps/1646512322/medtech-compliance-tracker) |
| Med-device | Safety Risk for Jira | Links risks to controls and tests | 4 installs | [S](https://marketplace.atlassian.com/apps/3969982639/safety-risk-for-jira) |
| Med-device | SAMD Complaint Risk Assessment | Free complaint risk assessment | | [S](https://marketplace.atlassian.com/apps/2529751197/samd-complaint-risk-assessment) |
| Part 11 / GxP | Vera Electronic Signatures for Jira; Sign for Jira; QC Approvals for Confluence (CSV package); Digital Rose apps | E-signatures, approvals; vendors say validation is the customer's job | | [S](https://marketplace.atlassian.com/apps/1220599/vera-electronic-signatures-for-jira), [S](https://marketplace.atlassian.com/apps/253749785/sign-for-jira), [S](https://marketplace.atlassian.com/vendors/1217482/digital-rose) |
| Audit | Baseline for Jira (beta) | Tamper-evident snapshots of issues for MedTech/pharma | | [S](https://community.atlassian.com/forums/Jira-questions/Looking-for-MedTech-Pharma-Teams-to-Beta-Test-21-CFR-Part-11-ISO/qaq-p/3242243) |
| Incident / CAPA | Clearlane CAPA & Nonconformance | CAPA with 5 Whys, signed plan, effectiveness check; free <=10 users | | [S](https://marketplace.atlassian.com/apps/2309772703/capa-nonconformance-for-jira-by-clearlane) |
| Incident / CAPA | Quality Events for Jira | CAPA, deviations, concessions; names ISO 13485, 9001, IATF 16949; v2.0.0 Sep 2026, no installs | | [S](https://marketplace.atlassian.com/apps/3669831043/quality-events-for-jira) |
| Incident | Phoenix Incident Management (14 installs), incident.io (1,065), AfterIncident, Afterbrief | IT incident lifecycle and postmortems, not clinical | | [S](https://marketplace.atlassian.com/apps/1238126/phoenix-incident-management) |
| Clinical trials | None on Marketplace found. Use is DIY Jira: one academic example of Jira workflows validating protocol per participant plus Confluence for trial notes | | [case study](https://go.isostech.com/implementing-and-optimizing-atlassian-tools-for-university-case-study) [S]; community [thread](https://answers.atlassian.com/t5/Research-Healthcare-discussions/Tracking-clinical-trial-administration-through-JIRA/td-p/2045743) [S] |
| Clinical trials (non-Atlassian) | Veeva Vault CTMS (built-in deviation tracking), WCG site CTMS | Incumbents; no documented Jira connector | | [Veeva brief](https://www.veeva.com/resources/ctms-product-brief/) [S] |
| Hospital ops | None dedicated. Closest: JSM healthcare intake/SLA guidance | | [Seibert](https://us.seibert.group/blog/healthcare-intake-jira) [S], [community SLA](https://community.atlassian.com/t5/App-Central-articles/SLAs-in-Action-Part-2-Healthcare/ba-p/3106180) [S] |
| Rehab / physio | Physitrack (home exercise programmes, PROMs, 18,000+ exercises claimed), MedBridge, Jane integration. Nothing on Atlassian ("searched, none found": "physiotherapy rehabilitation exercise programme software Jira Confluence Atlassian") | | [Physitrack](https://www.physitrack.com/insights/home-exercise-program-software) [S], [MedBridge](https://www.medbridge.com/physiotherapy-software) [S] |
| Native | Atlassian GxP resources page; Rovo guardrails | | [Atlassian GxP](https://www.atlassian.com/trust/compliance/resources/gxp) [S] |

Past winners adjacent: FleetOps, YardMaster, Compliant Workflows for Jira (2025 Specialized); Immutable Ledger for Jira (2025 Runs on Atlassian): [winners](https://www.atlassian.com/blog/developer/meet-the-winners-of-codegeist-2025-atlassian-williams-racing-edition). No healthcare app placed in 2025.

### 1.2 GitHub: competing 2026 entries (very crowded for med-device/GxP)
Med-device QMS / design control / Part 11 (all Forge + Rovo/MCP):
- [slashgnr/trace](https://github.com/slashgnr/trace) IEC 62304 audit readiness (12-08)
- [armageden/MedTrace](https://github.com/armageden/MedTrace) 62304/14971/Part 11; spec drift revokes signatures (12-04)
- [Dima2023/trace-and-decide](https://github.com/Dima2023/trace-and-decide) decision log + 62304 traceability + 14971 (12-04)
- [vero-code/heliotrope](https://github.com/vero-code/heliotrope) 62304 and 14971 risk assessment (11-14)
- [Torpedas/regpulse-forge](https://github.com/Torpedas/regpulse-forge) 21 CFR 820 design control + FMEA + rovo:mcp (11-27)
- [orvenant/medtrace-iq](https://github.com/orvenant/medtrace-iq) (11-25), [devbox-zero-ops/changeproof-mcp](https://github.com/devbox-zero-ops/changeproof-mcp) (11-25), [VladimirRadev/changeproof](https://github.com/VladimirRadev/changeproof)
- CAPA: [ngominhtam1998/biotrace-capa](https://github.com/ngominhtam1998/biotrace-capa) (Teamwork Graph, 12-08), [webinstudio-plugins/medcapa-context](https://github.com/webinstudio-plugins/medcapa-context) (12-04), [moelsaka01/qualitytrace](https://github.com/moelsaka01/qualitytrace) (8D/CAPA, 12-08), [alphonshhhomenicmtu/trialguard-gxp-codegeist](https://github.com/alphonshhhomenicmtu/trialguard-gxp-codegeist) (GxP + Teamwork Graph, 12-06)
Hospital/clinical operations:
- [yasinDoc/slice](https://github.com/yasinDoc/slice) near-miss reports to patient-safety signals (12-06)
- [princejsps12-ux/recallradar](https://github.com/princejsps12-ux/recallradar) FDA device recalls matched to hospital devices (12-07)
- [raushan0007/imaging-incident-triage](https://github.com/raushan0007/imaging-incident-triage) imaging IT incidents (11-12)
- [G-ojies/lab-qc](https://github.com/G-ojies/lab-qc) Westgard QC for labs (11-18)
- [QrComTech/gxp-deviation-investigator](https://github.com/QrComTech/gxp-deviation-investigator) GMP deviations (11-30)
- [Sravie25/carerelay-ai](https://github.com/Sravie25/carerelay-ai), [ragininarang/payer-correction-review](https://github.com/ragininarang/payer-correction-review) (12-02)
Not found in GitHub search (so far): rehab/physiotherapy programme tracking (query "forge jira rehabilitation": 0 results; "physio" none), clinical-trial protocol-deviation/visit-window apps beyond TrialGuard and gxp-deviation-investigator, hospital rostering/bed flow.
Papers: Jira-based clinical-trial risk/issue tracking paper (snippet only) [PMC6951877](https://rcastoragev2.blob.core.windows.net/dcfcbb824f32b4683852388fb8e3ff5b/PMC6951877.pdf) [S].

### 1.3 Gaps (healthcare)
1. Med-device QMS is saturated; differentiation must be the "so what" for a regulator: Ketryx and Greenlight own the story ([Ketryx](https://marketplace.atlassian.com/apps/1228398/ketryx-lifecycle-management-for-jira) [S], [Greenlight vs Ketryx](https://www.greenlight.guru/greenlight-vs-ketryx) [S]). A third traceability matrix will be one of 10+ Codegeist entries. If we enter, pick a narrow, demonstrable thing the above do not: e.g. live change impact (which signed requirements/risk controls a Jira change invalidates) is already claimed by MedTrace; avoid.
2. Rehabilitation/physiotherapy programmes: no Atlassian-side product and no 2026 entry found. Incumbents (Physitrack, MedBridge) are patient-app/exercise-library tools ([Physitrack](https://www.physitrack.com/insights/home-exercise-program-software) [S]); nothing found manages the programme as a governed, versioned protocol with clinician sign-off, progression criteria, clinical-team tasks, and outcome review, which is the shape Jira/Confluence handle well. Risk: PHI, so model protocol templates and de-identified cohort/progression rules, not patient records. This is the biggest white space found, but I could not verify real demand beyond the absence of products.
3. Clinical trial site operations: DIY Jira use is documented but no Marketplace product; CTMS vendors do deviation tracking natively with no Jira connector found ([Veeva](https://www.veeva.com/resources/ctms-product-brief/) [S], [community](https://answers.atlassian.com/t5/Research-Healthcare-discussions/Tracking-clinical-trial-administration-through-JIRA/td-p/2045743) [S]). Only two entries on GitHub (GxP-oriented), so moderately open for protocol amendment impact (which sites/consents/visit schedules a protocol change touches) built from Confluence protocol pages + Jira tasks.
4. Hospital ops: no dedicated Marketplace app found; guidance treats Jira as IT/service desk ([Seibert](https://us.seibert.group/blog/healthcare-intake-jira) [S]). Entries cover imaging IT, recalls, near-misses. Open: facility/biomedical-engineering maintenance, discharge/handoff task coordination without PHI.
5. Part 11 / validation burden: vendors disclaim and push validation to the customer ([Vera](https://marketplace.atlassian.com/apps/1220599/vera-electronic-signatures-for-jira) [S], [community](https://community.atlassian.com/t5/Confluence-questions/FDA-Compliance-Part-11-GAMP/qaq-p/78916) [S]); an app that produces a validation evidence package (IQ/OQ style) for itself is rare but maybe too heavy for 14 days.
6. Jira/Confluence context underused: signatures and approvals are recorded, but not "why": linking a risk-control decision to the Confluence discussion and the people who signed. Trace-and-decide and ChangeProof start there.

## 2. FINANCE (short)
- Products: Issue History for Jira, Sphior Ledger (2 installs), Audit Trail & Compliance Analytics, Adaptavist CMDB for financial services ([community](https://community.atlassian.com/forums/App-Central-articles/How-Finance-Companies-Keep-Jira-Audit-Ready/ba-p/3103626) [S], [Sphior/audit trail](https://marketplace.atlassian.com/apps/2617386973/audit-trail-and-compliance-analytics-for-jira) [S]). Atlassian says no vendor certification claims for DORA; each institution assesses itself ([Atlassian DORA](https://www.atlassian.com/trust/compliance/resources/dora)).
- GitHub: [aegis-grid](https://github.com/kumar-pavan-kb/aegis-grid) (EU DORA incident materiality, 1 star, 12-08), [subair99/reportable](https://github.com/subair99/reportable) (regulatory notification clocks, 12-08), [cyberhooman/regulator-clock](https://github.com/cyberhooman/regulator-clock), [neimasilk/closeproof](https://github.com/neimasilk/closeproof).
- Gap: regulatory clocks for incidents are now covered 3 times. Change-approval evidence (SOX style) has only audit-log apps; weak on linking approval to the actual change and the discussion.

## 3. MANUFACTURING (short)
- Products: Clearlane CAPA, Quality Events for Jira, Qity BV, ProSolvr RCA ([S](https://marketplace.atlassian.com/apps/1233533/prosolvr-root-cause-analysis-for-jira)); community says no explicit full 8D app found ([thread](https://community.atlassian.com/t5/Jira-Mobile-Apps-questions/Any-template-available-to-manage-CAPA-Processes-in-Jira-or-Jira/qaq-p/1343938) [S]). 2025 winners: Manufacturing 3D Visualizer (Runs on Atlassian), YardMaster, FleetOps.
- GitHub: [Fuze5k/clean-point](https://github.com/Fuze5k/clean-point) (8D lead in Rovo, 11-22), [qualitytrace](https://github.com/moelsaka01/qualitytrace) (8D/CAPA, 12-08).
- Gap: 8D is claimed by 2 entries. Supplier quality, shop-floor change (ECO/ECN) approvals tied to affected work orders: no Marketplace app found, no repo found for "supplier quality" ("forge jira supplier quality" returned nothing).

## 4. AUTOMOTIVE (ISO 26262 / ASPICE) (short)
- Products: Grava (ISO 26262 HARA/FMEA in preview, later edition), NSYS Requirements Management (ASPICE/62304/DO-178C evidence claims), 4Spec (ASIL/DAL/risk class), Links Explorer, RMsis, Tracestitch, Requira ([Grava](https://marketplace.atlassian.com/apps/4027915337/grava) [S], [NSYS](https://marketplace.atlassian.com/apps/1234976/nsys-requirements-management-for-jira) [S], [4Spec](https://marketplace.atlassian.com/apps/2896869665/4spec-requirements-test-management-for-jira) [S]). No independent ASPICE assessment evidence found.
- GitHub: [librevlad/traceguard](https://github.com/librevlad/traceguard) (ASPICE + 26262 traceability audit, Rovo + MCP, 11-28); only one.
- Gap: ASPICE work-product evidence per process area (SWE.1-6), ASIL decomposition checks, and supplier (OEM-Tier1) change propagation. Nobody visible does assessor-ready evidence packs; traceguard covers gaps only.

## 5. Verdict
- Most crowded: med-device QMS traceability/CAPA (13+ repos), regulatory clocks.
- Least crowded found: rehab/physiotherapy programme governance; clinical-trial site ops; hospital facility/biomed maintenance; automotive evidence packs; supplier quality. Specialized is also the track where past winners were operational (fleet, yard), so a concrete operational workflow with clear user may score better than another compliance matrix.
- Always demo with synthetic data, state PHI-free design, and prefer Forge storage/SQL for Runs on Atlassian.

Queries used: marketplace/vendor: "Ketryx Jira app IEC 62304...", "Atlassian Marketplace clinical trial management Jira Confluence GxP 21 CFR Part 11", "Jira for hospital operations OR healthcare IT OR patient safety incident Marketplace app", "physiotherapy rehabilitation exercise programme software ... Atlassian", "clinical research site operations Jira OR Confluence protocol deviation CTMS", "Greenlight Guru OR Ketryx OR Jama design controls Jira", "...ASPICE ISO 26262...", "...manufacturing quality CAPA 8D...", "...banking SOX DORA...". GitHub: "forge jira clinical/patient/hospital/ISO 13485/IEC 62304/ISO 26262/rehabilitation/GxP/clinical trial/physio/manufacturing/ASPICE/supplier quality/bank compliance/lab quality".
