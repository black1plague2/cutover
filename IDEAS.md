# Ideas: Codegeist 2026 (iteration 1)

Written 8 Dec 2026 by Opus from RESEARCH/*.md. Time left: about 14 days (deadline 23 Dec 01:30 IST).
Scores are 1-5 per criterion, each 20%, max 25. Past learning: Opus scores run 4-6 points high before Fable, so treat these as relative ranks only.

Ground rules drawn from research:
- Winners in 2024/2025 were narrow, finished, permission-aware apps for a named user; Rovo-bonus winners were often podium apps too; "Runs on Atlassian" (no egress) was rewarded both years.
- Avoid what Rovo ships natively: triage, PR-vs-ticket review, release notes, sprint planning, DACI doc review, duplicate detection.
- Avoid saturated 2026 niches: med-device QMS traceability, CAPA/8D, regulatory clocks, release readiness, decision logs.
- Bonus plan for every idea: `rovo:agent` + `rovo:action`s (safe on the judge's demo site) and the same actions exposed via `rovo:mcp` with a skill.md (needs a judge admin toggle, so shown in the video and documented). Skip `rovo:agentConnector` (needs external hosting, breaks Runs on Atlassian). Teamwork Graph only where data is not health/HR.

---

## Specialized Industries

### S1. AmendRadar: protocol amendment impact for clinical-trial sites (TOP 2)
| Field | Content |
|---|---|
| Name + one line | When a sponsor publishes a new protocol version in Confluence, a Rovo agent diffs it against the last approved version, classifies each change (visit window, eligibility, procedure, safety reporting, consent-relevant) and turns it into a site impact plan in Jira: re-consent tasks, staff retraining, visit schedule updates, IRB/ethics submission, with owners and due dates. |
| Problem | Protocol amendments are frequent and slow to implement; sites miss changes, run visits under the old version and generate protocol deviations. Tufts CSDD figures commonly cited: most protocols get at least one substantial amendment, each costing months and hundreds of thousands of dollars (numbers to verify before they go in the pitch). |
| Who hurts | Clinical research coordinators and site managers at hospitals/SMOs; sponsor/CRO study managers. |
| Existing solutions and gaps | No Marketplace clinical-trial app found; DIY Jira use documented ([community](https://answers.atlassian.com/t5/Research-Healthcare-discussions/Tracking-clinical-trial-administration-through-JIRA/td-p/2045743) [S]). Veeva Vault CTMS tracks deviations but has no Jira connector ([Veeva](https://www.veeva.com/resources/ctms-product-brief/) [S]). Only 2 GxP-flavoured Codegeist repos, neither on amendments. |
| Our USP | Turns a document change into a governed, owner-assigned implementation plan, with an "effective-from" gate: until every critical task is done, the agent warns anyone scheduling a visit under the new version. PHI-free by design (protocol and site operations only, no patient data), so Teamwork Graph is allowed too. |
| Why it wins | Tech 4 (structured diff of Confluence versions, rule + Rovo classification, Jira bulk creation, gating). Design 4 (impact board in a Jira project page + Confluence byline). Impact 5 (concrete, costly, recognisable to life-science judges). Innovation 4 (white space). Presentation 4 (before/after amendment demo is visual). **19-21.** |
| Feasibility | High. Confluence page versions API + Jira REST via `asApp`, Forge SQL/KVS, UI Kit. Risk: diff quality on long protocols, keep demo protocol short and sectioned; claims must be sourced. |
| Fit with Garv | Clinical/healthcare domain (OncoSetu, clinical work), AI agents, full-stack. |

### S2. RehabFlow: governed neurorehab programmes on Jira + Confluence (TOP 2)
| Field | Content |
|---|---|
| Name + one line | A rehab service stores its programme protocols (stroke upper limb, post-ACL) as versioned Confluence pages with phases and progression criteria; each patient episode is a pseudonymised Jira issue moving through phases; a Rovo "Progression Coach" checks logged outcome measures (pain, ROM, Berg, FMA-UE) against the protocol's criteria and recommends advance / hold / escalate, citing the protocol clause, for clinician sign-off. |
| Problem | Progression decisions are inconsistent between therapists; protocols live in PDFs; services can't see who is overdue for review or drifting from protocol. |
| Who hurts | Physio/neurorehab team leads and clinicians in multi-therapist services. |
| Existing solutions and gaps | Physitrack, MedBridge are patient exercise apps ([Physitrack](https://www.physitrack.com/insights/home-exercise-program-software) [S]); nothing on Atlassian; no 2026 repo found. |
| Our USP | Protocol-as-code with clinician sign-off and an explainable progression check; caseload board shows who's due, stuck, or off-protocol. |
| Why it wins | Tech 4, Design 4, Impact 3 (real pain, but judges may doubt rehab services use Jira), Innovation 5, Presentation 4. **19-20.** |
| Feasibility | High technically. Risks: storing outcome scores is health data (Atlassian bars it from Teamwork Graph and judges may flag privacy); "does a physio clinic use Jira?" credibility. |
| Fit with Garv | Strongest personal fit (XR neurorehab work). |

### S3. ASPICE Evidence Pack (automotive)
| Field | Content |
|---|---|
| Name + one line | Agent assembles assessor-ready ASPICE work-product evidence per process area (SWE.1–6) from Jira issues, links and Confluence pages, and lists gaps. |
| Gap | Only [traceguard](https://github.com/librevlad/traceguard) covers gaps; nobody builds the evidence pack. |
| Scores | Tech 4, Design 3, Impact 4, Innovation 3, Presentation 3. **17.** Weak fit with Garv, niche judges. |

## Software Teams

### SW1. Decision Guard: past decisions checked against new work
| Field | Content |
|---|---|
| Name + one line | When an issue or PR touches a component, the agent finds Confluence decisions about it ("we chose not to cache user profiles") and warns if the new work contradicts one. |
| Gap | Decision logs are record-only; Decision Director reviews docs only ([agents](https://support.atlassian.com/rovo/docs/atlassian-agents/)). But decision-log space is saturated in 2026 repos ([premise](https://github.com/gunalanmoorthy-dev/premise) and others). |
| Scores | Tech 4, Design 3, Impact 4, Innovation 3, Presentation 3. **17.** Crowded track. |

### SW2. Agent Work Receipts
| Field | Content |
|---|---|
| Name + one line | Evidence trail for work done by AI coding agents (Rovo Dev, Jira Coding Agent): what was asked, what changed, which tests ran, who approved, attached to the Jira issue. |
| Gap | No Marketplace app; repos proof-of-done and keyrook-shipgate starting. |
| Scores | Tech 4, Design 3, Impact 3, Innovation 4, Presentation 3. **17.** |

## Business Teams

### B1. Obligation Keeper: contract commitments after signature
| Field | Content |
|---|---|
| Name + one line | Reads a signed contract/SOW page in Confluence, extracts obligations (deliverables, SLAs, renewal and notice dates) into Jira with owners, and warns when Jira scope drifts from what was promised. |
| Gap | Contract apps stop at signature; only SpendPilot touches renewals; ClauseGuard/tollgate cover pre-signature. |
| Scores | Tech 4, Design 3, Impact 4, Innovation 3, Presentation 3. **17.** |

### B2. Coverage Map: absence vs delivery risk
| Field | Content |
|---|---|
| Name + one line | Combines leave calendar and Jira ownership to show which commitments lose their only owner during an absence. |
| Gap | HR tools stop at leave; but HR data is barred from Teamwork Graph and Frank (2025 winner) is adjacent. |
| Scores | **16.** |

---

## Ranked summary
1. **S1 AmendRadar** (19-21): white space, PHI-free (so privacy and Teamwork Graph are clean), credible cost story, strongest Stage-2 balance.
2. **S2 RehabFlow** (19-20): best fit with Garv, most novel, but weaker impact credibility and health-data risk.
3. SW1 Decision Guard, SW2 Agent Work Receipts, B1 Obligation Keeper (17): sound but in crowded or native-adjacent spaces.
4. S3 ASPICE Evidence Pack, B2 Coverage Map (16-17).

Top 2 (S1, S2) go to the Fable audit. Per Garv's AFK instruction the better one after Fable gets built straight away; he can override.
