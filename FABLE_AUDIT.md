# Fable audit: S1 AmendRadar vs S2 RehabFlow (8 Dec 2026)

Independent, adversarial read of BRIEF.md, IDEAS.md and RESEARCH/*. Web checks run 8 Dec.
[V] = I opened the page or the API result. [S] = search snippet only, open it before quoting.

## A. Audit

### S1 AmendRadar (as written in IDEAS.md): 17/25 (entrant said 19-21)
| Criterion | Score | Reason |
|---|---|---|
| Technological Implementation | 3 | "Diff, ask Rovo to classify, bulk-create issues" reads as an LLM wrapper unless the diff and task rules are deterministic and the gate is real. |
| Design | 3 | A board plus a byline is fine but unspecified; no review-before-create step, no empty/sample state. |
| Potential Impact | 4 | Problem is real and well quantified, but the premise "sponsor publishes the protocol in Confluence" is false in practice (protocols are Word/PDF in Veeva Vault or an eTMF). |
| Innovation | 4 | Nothing on Marketplace, nothing in public 2026 repos, incumbents work elsewhere in the lifecycle. |
| Presentation | 3 | Before/after is visual, but the story breaks if a judge asks "who has protocols in Confluence?" |

**Novelty check**
- Marketplace: no clinical-trial or amendment app found [V search](https://marketplace.atlassian.com/apps/1646512322/medtech-compliance-tracker) (nearest are med-device: MedTech Compliance Tracker, Ketryx, Baseline for Jira).
- Public Codegeist 2026 repos: GitHub API queries "forge rovo protocol amendment", "codegeist amendment", "forge jira clinical trial", "forge confluence version diff impact", "forge rovo sop change" all returned 0 [V]. Only clinical-trial repo is [trialguard-gxp-codegeist](https://github.com/alphonshhhomenicmtu/trialguard-gxp-codegeist) [V]: CAPA, FMEA and a Part 11 hash chain on bundled demo data; no amendments, diffs, re-consent or site tasks. Private repos are invisible, so this is "none seen", not "none exist".
- Vendors: Advarra "amendment intelligence" predicts and avoids amendments at design time for sponsors, not site implementation [S](https://www.advarra.com/blog/what-protocol-amendments-reveal-about-trial-design/). Veeva handles amendments inside EDC builds (casebook changes without migration) [S](https://www.veeva.com/eu/resources/implementing-study-amendments-without-downtime-or-data-migrations/). WCG gives sites a manual PDF checklist [S](https://www.wcgclinical.com/wp-content/uploads/2026/09/Sponsor-Site-Protocol-Amendment-Checklist-A-1.pdf), which is evidence the work is still manual. Florence eBinders, Medidata, Signant: no amendment-to-task feature surfaced in my searches (not proof of absence; I did not open their product pages).
- Native Rovo: Confluence "Summarize changes" gives a prose summary of edits since your last visit, skips macros, and has an open accuracy bug [V](https://support.atlassian.com/confluence-cloud/docs/summarize-changes-with-atlassian-intelligence/), [S](https://jira.atlassian.com/browse/CONFCLOUD-83967). This is the overlap a judge will think of first. It stops at a summary: no classification, no tasks, no owners, no gate.
- Pattern precedent: Frank (2025 Business winner) turned onboarding docs into tasks. Helps (judges like the pattern) and hurts (doc-to-tasks alone is not new).

**Use-case credibility.** Research sites (hospital coordinators) mostly do not live in Jira. Who does: CROs and site networks/SMOs with Atlassian already deployed (one clinical-research company runs 12,000+ Jira users [S](https://arctiq.com/customer-stories/leading-life-sciences-organization-achieves-worldwide-buy-in-with-arctiq)), academic medical centre trial units [S](https://go.isostech.com/implementing-and-optimizing-atlassian-tools-for-university-case-study), and biotech sponsor clin-ops teams. A community poster asked for exactly amendment tracking in Jira and noted few public examples [S](https://answers.atlassian.com/t5/Research-Healthcare-discussions/Tracking-clinical-trial-administration-through-JIRA/td-p/2045743). Installer: clinical operations lead or study manager at a CRO, SMO or AMC that already has Jira. Say so plainly; do not pretend bedside coordinators use Jira.

**Risks**
- Feasibility on the judge's demo site: good. Confluence versions API, Jira REST, storage and UI all work without Rovo; the agent is additive.
- Privacy: clean if kept at site level (no participant rows). "Re-consent" must be a per-site task with a count, never a participant list.
- Demo fragility: long-protocol diff quality; 25 s function limit on bulk issue creation; a judge's site has no protocol page, so without a "load sample study" button the app looks empty.
- Stage 1: low risk. Real Forge modules, real Jira and Confluence APIs.

**Bonus fit.** Rovo agent/actions: strong (domain actions other agents can call). rovo:mcp: good, same actions, but needs a judge-side admin toggle. Teamwork Graph: allowed (no health data) but needs an admin connection step and adds little; lowest value per day.

### S2 RehabFlow: 15/25 (entrant said 19-20)
| Criterion | Score | Reason |
|---|---|---|
| Technological Implementation | 3 | Threshold checks of custom fields against criteria is simple rule evaluation; the hard part (parsing criteria from prose) is where it gets fragile. |
| Design | 3 | Caseload board is plausible; Jira issue as a patient episode feels forced. |
| Potential Impact | 2 | Physio and neurorehab services do not run on Jira; no evidence of demand in the research file, only absence of products. |
| Innovation | 4 | Genuinely unseen on Atlassian. |
| Presentation | 3 | Clear story, but the first judge question ("patient outcome scores in Jira?") has no good answer. |

**Novelty check.** No Marketplace app, 0 repos for "forge rovo rehab" and "forge jira physiotherapy" [V]. Outside Atlassian the incumbents own the clinician: Physitrack and MedBridge capture outcomes through programmes [S](https://www.medbridge.com/enterprise/patient-adherence-tracking/), and EMRs (Jane, Cliniko, WebPT) hold the record. Empty space here is more likely "no market" than "white space".

**Use-case credibility.** Weak. The buyer would have to adopt Jira to use the app. Nobody installs this on an existing site.

**Risks.** Pain, ROM, Berg and FMA-UE scores per episode are health data even when pseudonymised; Atlassian bars it from Teamwork Graph, and a judge can mark it down on privacy alone. "Advance / hold / escalate" recommendations look like clinical decision support, which invites a regulated-device question the pitch cannot answer in 5 minutes. Stage 1 passes, Stage 2 Impact sinks it.

**Bonus fit.** Agent: fine. MCP: fine. Teamwork Graph: not allowed.

## B. Verdict and reinvention

**Build S1. Do not build S2.** S1 has a quantified problem with a recent peer-reviewed source, a clean privacy position, no visible competitor and users who already own Jira. S2 has the better personal story but loses on Impact and privacy, and those cannot be fixed in 13 days. Keep the neurorehab background as the "why me" line in the video, nothing more.

S1 as written still needs three fixes: a true premise, a non-wrapper engine, and one memorable screen.

### Reinvented: **Cutover** (protocol amendment cutover control for clinical-trial operations)
One line: "When a protocol amendment lands, Cutover shows every site which version it is cleared to run, and what stands between it and the new one."

Reframe: the unit of value is not the diff, it is the mixed-version window. Sites run different protocol versions for months after an amendment; that is where deviations come from. Cutover makes that window visible and short.

**User and premise (say this in the first 20 seconds).** Study manager / clin-ops lead at a CRO, site network or academic trial unit that already runs Jira. The protocol of record stays in the eTMF. The team keeps a working protocol page in Confluence (Word import is native) with the Schedule of Activities as a table. Cutover complements the CTMS; it does not replace it.

**How it works**
1. Structured diff, deterministic: walk the two page versions' ADF, anchor by heading number, and diff the Schedule of Activities table cell by cell ("ECG added at Visit 3", "Visit 4 window ±3d changed to ±1d"). No model needed for this step.
2. Classify each change with a rule table (section and keyword rules: eligibility, visit window, procedure, safety reporting, consent-relevant, administrative). Rovo is asked only to explain prose changes in plain words and to propose a class when rules do not match; the user confirms.
3. Playbook: an editable mapping of change class to task templates (IRB/EC submission, ICF revision, re-consent active participants, staff training, pharmacy/lab manual update, EDC/visit-calendar update) with role and due offset.
4. Human review: a plan screen lists proposed tasks per site; the study manager edits and clicks Approve. Only then are Jira issues created (queued, idempotent), each carrying the clause before/after.
5. Cutover board: sites by gate matrix (ethics approval, consent form, training, systems). Each site shows "cleared for v2.0" or "running v1.0, 3 gates open", plus days in mixed-version state.
6. Gate: while a site is not cleared, any issue in the study project labelled as a visit for that site gets a banner and a flag naming the open gates.

**The wow moment (one continuous take, about 40 seconds).** Edit one cell in the Schedule of Activities and one eligibility sentence, click Publish. Cut to the board: two changes appear with before/after clauses, the plan proposes 11 tasks across 4 sites, Approve, tiles turn amber. Open a "Visit 3, Site 02" issue: red banner "Site 02 not cleared for v2.0: ethics approval and training open". Ask the agent "Which sites can run v2.0 today?" and it answers with the same data and links. Then close the last task for Site 01 and its tile turns green.

**USP against everything found**
| Competitor | What it does | Cutover difference |
|---|---|---|
| Rovo "Summarize changes" | Prose summary since last visit, skips macros | Clause- and table-cell-level structured diff, tasks, owners, gate |
| Advarra amendment intelligence | Avoids amendments at design time (sponsor) | Implements the amendment after it exists (ops/site) |
| Veeva Vault EDC / CTMS | Amends the data-capture build; tracks deviations after they happen | Prevents the deviation; lives where the ops team already tracks work |
| WCG amendment checklist | Manual PDF | Same checklist generated per change, per site, tracked |
| TrialGuard repo, GxP/CAPA entries | Quality events and signatures | Different object: version cutover, not CAPA |
| Frank-style doc-to-tasks | One-off extraction | Version-to-version, with a readiness gate |

**Forge modules (manifest types)**
- `confluence:contentBylineItem`: protocol version status and "Analyse amendment".
- `trigger` on `avi:confluence:updated:page`: detect a new version of a registered protocol page.
- `jira:projectPage`: Cutover board, plan review, playbook editor (Custom UI for the matrix; UI Kit elsewhere).
- `jira:issuePanel` (or `jira:issueContext`): clause before/after on tasks; gate banner on visit issues.
- `trigger` on `avi:jira:created:issue` and `avi:jira:updated:issue`: apply and clear gate flags, recompute site readiness.
- `consumer` + queue (`@forge/events`): issue creation in batches, safe under the function time limit.
- `scheduledTrigger`: daily overdue-gate digest comment.
- `sql` (Forge SQL) or KVS custom entities: studies, sites, versions, changes, plan items, audit log.
- `rovo:agent` "Cutover Analyst" with `rovo:action`s: `listProtocolChanges`, `getSiteReadiness`, `explainChange`, `proposePlan`, `listOpenGates`. Add `app.rovo` metadata now (required from 5 Jan 2027, which falls inside the judging window).
- `rovo:mcp`: the same read actions as tools, plus a skill.md in the repo.
- `function` resolvers; no `remotes`, no external fetch, no `llm` module (keeps Runs on Atlassian and zero cost).
- NICE only: `jira:workflowValidator` hard gate (company-managed projects only, needs judge workflow setup), `jira:dashboardGadget`.

**Bonus targets.** Primary: Best Agents (actions are reusable domain tools). Secondary: Best app with Atlassian MCP (same actions, low extra cost; show an external client calling `getSiteReadiness` in the video because judges may not flip the admin toggle). Skip Teamwork Graph. Marketplace bonus only if the listing form can be submitted by day 8 without stealing build time (a review ticket link is enough).

**Scope for about 10 build days**

MUST
- "Load sample study" button: creates the protocol page (v1 and v2), 4 sites, a study project and a few visit issues. Without this, judges see an empty app.
- Section-anchored diff plus Schedule of Activities cell diff, on a protocol of about 8 sections and one table.
- Rule classification with user override; six change classes.
- Default playbook (about 8 task templates), editable in a simple form.
- Plan review and Approve; queued, idempotent issue creation with clause citation.
- Cutover board with site by gate matrix and mixed-version day counter.
- Soft gate (flag plus banner) on visit issues.
- Rovo agent with 4-5 actions, every one working from stored data so answers match the board.
- rovo:mcp exposing the read actions; skill.md.
- Full path works with Rovo absent (rules only).
- Judge setup guide of at most 6 steps; install tested on a second account and a fresh site by day 6.
- Honest wording: "decision support; a person approves the plan", no validation or Part 11 claims.

NICE (in this order, only after the video is recorded once)
- Hard workflow validator. Audit-log export page. Dashboard gadget. Country/site-specific playbooks. Multi-amendment stacking. Teamwork Graph connector. Marketplace listing.

Suggested days: 1 data model, sample seeding, manifest skeleton; 2-3 diff engine with unit tests; 4 classification and playbook; 5 plan review and queued creation; 6 board, then install test on a second site; 7 gate and issue panel; 8 agent, actions, MCP; 9 polish, empty and error states, setup guide; 10 video and write-up. Days 11-13 are buffer, not features.

Honest projected score if MUST is finished and polished: Tech 4, Design 4, Impact 4, Innovation 4, Presentation 4-5 = 20-21. Podium is plausible in Specialized Industries; not assured in a field of 8,700 registrants.

**Three things most likely to lose points, and the prevention**
1. "Trial sites do not use Jira, protocols are not in Confluence" (Impact, Presentation). Name the real user (CRO/SMO/AMC ops team already on Jira), state that the eTMF stays the record, show the Word import in two seconds, cite the 12,000-user CRO deployment and the community thread. Never say "replaces CTMS".
2. Reads as an LLM wrapper, or breaks on the judge's site (Tech, Stage 2 consistency). Deterministic diff and rules with tests; Rovo optional; sample-study button; queued creation; install from the share link on a clean site before day 7; every agent answer backed by a stored record so video and install behave the same.
3. Bonus sprawl leaves the core unpolished (Design). One board done properly beats three half-modules. Teamwork Graph and the hard validator stay out until the video exists. Add a review-before-create step and proper empty, loading and error states; these are what Design judges notice.

**Facts for the pitch**
| Claim | Status | Source |
|---|---|---|
| 76% of Phase I-IV protocols have at least one amendment, up from 57% in 2015 | [S] open the PDF and quote exactly | Tufts CSDD, [Ther Innov Regul Sci 2024](https://link.springer.com/content/pdf/10.1007/s43441-024-00622-9.pdf) |
| Mean 3.3 amendments per protocol, up from 2.1 | [S] same paper; also in ACRP [V] | same; [ACRP, Aug 2026](https://acrpnet.org/2026/08/11/navigating-protocol-amendments-understanding-the-growing-burden-and-charting-a-path-forward) |
| About 260 days from identifying the need to amend to last oversight approval | [S] same paper | same |
| Sites operate under different protocol versions for an average of 215 days | [S] same paper. This is the headline stat for Cutover; verify first | same |
| Median direct cost of a substantial amendment: $141,000 (Phase II), $535,000 (Phase III) | Figures confirmed by search summary; it is the 2016 study on 2010-13 protocols, so date it | [Getz et al. 2016](https://journals.sagepub.com/doi/abs/10.1177/2168479016632271) |
| 57% of protocols had a substantial amendment; 45% of amendments avoidable | Same 2016 study; superseded by the 76% figure, do not mix the two | same |
| About 87% of site professionals report amendment-related timeline delays | [V] in ACRP, which cites a 2025 WCG survey; secondary source | ACRP link above |
| "Up to $1 million" per Phase III amendment | [V] in ACRP but loosely sourced; avoid | ACRP link above |
| "89 days from approval to first participant re-consented" | Unverified, single consultancy guide; do not use | [IntuitionLabs](https://intuitionlabs.ai/articles/protocol-amendment-version-control-trial-systems) |
| Amended protocols may not be implemented at a site before ethics approval, except to remove an immediate hazard | Standard GCP (ICH E6; 21 CFR 312.30); I did not open the texts today, check wording before quoting | ICH E6, 21 CFR 312.30 |
| No clinical-trial app on Atlassian Marketplace | "None found on 8 Dec", not "none exist" | searches above |

Update 11 Dec: the four Tufts 2024 figures (76%, 3.3, 260 days, 215 days) are now checked against the paper's abstract; see docs/FACTS.md for the exact wording and which rows may be quoted.

The older "76% / $141k / $535k" mash-up in circulation mixes two studies ten years apart. Quote each with its year.
