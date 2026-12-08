# Research: Apps for Software Teams (code review, deployment awareness, issue triage)

Date 8 Dec 2026. [S] = only seen in a search snippet, not opened. GitHub data from the GitHub search API on 8 Dec 2026 (all repos tagged Codegeist 2026 have 0 stars unless noted).

## 1. Existing products

### Atlassian native (redundancy risk, details in platform-and-winners.md)
- Rovo Dev Code Reviewer, validates PRs against Jira acceptance criteria, Bitbucket Cloud + GitHub; moves to credit pricing inside Jira subscriptions from 3 Dec 2026: [Atlassian page](https://www.atlassian.com/software/rovo-dev/code-review) [S], [licensing](https://www.atlassian.com/licensing/rovo-dev) [S].
- Jira Triage Agent, Blocker Checker, Readiness Checker, Release Notes Drafter, Jira Delivery Agent, Jira Coding Agent, Ops Expert: [out-of-the-box agent list](https://support.atlassian.com/rovo/docs/atlassian-agents/).
- Triage Assistant use case: [Atlassian](https://www.atlassian.com/software/rovo/use-cases/triage-assistant) [S].

### Marketplace apps
| App | What it does | Installs/rating | Link |
|---|---|---|---|
| Korekt AI for Bitbucket | AI PR review, security issues, checks JIRA ticket compliance; Bitbucket/GitHub/Azure DevOps. Free. Not Forge-confirmed. | not shown | [S](https://marketplace.atlassian.com/apps/3664697542/korekt-ai-for-bitbucket) |
| PulseAI: AI Triage, Summaries, Duplicates | Claude agent for Jira/JSM: summaries, triage, duplicate detection, reply drafts, undo. | 1 install | [S](https://marketplace.atlassian.com/apps/1121616640/pulseai-ai-triage-summaries-duplicates-for-jira) |
| AI Duplicate Detector & Issue Assistant | AI duplicates, confirm-then-merge (links, moves watchers). v4.0.0 Jul 2026. | not shown | [S](https://marketplace.atlassian.com/apps/807708114/ai-duplicate-detector-issue-assistant-for-jira) |
| Issue Duplicate Finder | Non-AI similarity analysis. | not shown | [S](https://marketplace.atlassian.com/apps/3082768133/issue-duplicate-finder-for-jira) |
| TicketIQ | Free vector-search duplicates. | not shown | [S](https://marketplace.atlassian.com/apps/3517075779/ticketiq) |
| AI Triage for Jira | AI draft replies, suggests priority/labels. | not shown | [S](https://marketplace.atlassian.com/apps/2283169376/ai-triage-for-jira) |
| Smart Assets Suggestions for Jira | Built-in Rovo agent fills Assets fields; usable in automation. | not shown | [S](https://marketplace.atlassian.com/apps/769496780/smart-assets-suggestions-for-jira) |
| DevOps Metrics: Deployment Frequency & Lead Time | DORA metrics from Jira releases/transitions, 100% Forge, v4.33 Sep 2026. | not shown | [S](https://marketplace.atlassian.com/apps/1055828654/devops-metrics-deployment-frequency-lead-time-for-jira) |
| DeployBeat DORA | DORA per project for self-hosted git/CI via HTTPS events. | not shown | [S](https://marketplace.atlassian.com/apps/1209470682/deploybeat-dora-metrics-for-self-hosted-git-ci) |
| Apwide Golive | Environment + release/deployment tracking as Jira objects. | not shown | [S](https://marketplace.atlassian.com/apps/1212239/apwide-golive-release-and-environments) |
| Vercel DevOps for Jira | Commits/deployments linked via issue key. | not shown | [S](https://marketplace.atlassian.com/apps/1457007424) |
| Greenlight Release Readiness & Approvals | Forge, release gate approvals with audit log. | not shown | [S](https://marketplace.atlassian.com/apps/3699874437/greenlight-release-readiness-approvals) |
| Decision Log for Confluence / Simple Decision Log for Jira / Teamcision / Decisions Helper | ADR/DACI style decision records. | not shown | [S](https://marketplace.atlassian.com/apps/2435494237/decision-log-for-confluence), [S](https://marketplace.atlassian.com/apps/1962325789/simple-decision-log-for-jira), [S](https://marketplace.atlassian.com/apps/1227148/teamcision-decision-making) |

Past Codegeist software-side winners worth knowing: Secure Notes for Jira, Sherlock Sync, AI Backlog for Jira (2025); Compass Whiteboard, Integrate with AWS for Jira (2024): see platform-and-winners.md.

### Other startups / tools (not searched in depth)
Bitbucket/GitHub native AI review (Rovo Dev, Copilot, CodeRabbit-type tools) exist outside Atlassian; I did not fetch pages for them. Searched: "AI code review Bitbucket Jira Rovo" only.

## 2. GitHub: competing 2026 entries and relevant OSS (GitHub search API, 8 Dec)
Crowded niches, direct competitors to a "software teams" idea:
- Release readiness / deploy risk: [ChiChidong/releasegate-ai-codegeist](https://github.com/ChiChidong/releasegate-ai-codegeist) (pushed 2026-12-08), [yaasiinaxmed/RunbookShield](https://github.com/yaasiinaxmed/RunbookShield) (12-08), [hpower2/releaseguard-rovo-forge](https://github.com/hpower2/releaseguard-rovo-forge) (12-07), [veldig/deploy-relay](https://github.com/veldig/deploy-relay) (12-04), [praveen1210/shipproof](https://github.com/praveen1210/shipproof) (12-08), [samadon1/racktwin](https://github.com/samadon1/racktwin) (11-30), [Keyrook-com/keyrook-shipgate](https://github.com/Keyrook-com/keyrook-shipgate) (12-08), [GPOLNFT/contextgate](https://github.com/GPOLNFT/contextgate) (12-08), [jiarong0423/concordia](https://github.com/jiarong0423/concordia) (12-08).
- Triage: [donatfarm01/triage-lens](https://github.com/donatfarm01/triage-lens), [hammy229/hedge](https://github.com/hammy229/hedge) (1 star), [zhengdaodeguL/context-triage-for-jira](https://github.com/zhengdaodeguL/context-triage-for-jira), [hotmchotdog/triage-agent-forge](https://github.com/hotmchotdog/triage-agent-forge), [dcz66614/triagemate](https://github.com/dcz66614/triagemate), [sagarrana217/vuln-triage-copilot](https://github.com/sagarrana217/vuln-triage-copilot), [ErenYeager1836/sarif-triage](https://github.com/ErenYeager1836/sarif-triage).
- PR/code review: [Muspinku/codegeist-pr-triage-agent](https://github.com/Muspinku/codegeist-pr-triage-agent), [yuvrajr221-create/ai-code-review-agent](https://github.com/yuvrajr221-create/ai-code-review-agent).
- Incident/postmortem: [nkinnacostly/postmortem-pilot](https://github.com/nkinnacostly/postmortem-pilot), [FMsongX2/hindsight-forge](https://github.com/FMsongX2/hindsight-forge), [HyunsikParker/change-suspects](https://github.com/HyunsikParker/change-suspects), [mtc0205/incident-time-machine](https://github.com/mtc0205/incident-time-machine).
- Knowledge/bus factor: [rudransh0708/understudy-codegeist-2026](https://github.com/rudransh0708/understudy-codegeist-2026), [drchamchi2-oss/keystone-for-jira](https://github.com/drchamchi2-oss/keystone-for-jira), [piyush0213/relay-for-jira](https://github.com/piyush0213/relay-for-jira).
- Scope/spec drift: [adoniscooool/codegeist-scopeguard](https://github.com/adoniscooool/codegeist-scopeguard) (PRD vs Jira contradictions), [gunalanmoorthy-dev/premise](https://github.com/gunalanmoorthy-dev/premise) (assumptions behind decisions), [ALikesToCode/proof-of-done](https://github.com/ALikesToCode/proof-of-done), [wenn-id/velageist-forge](https://github.com/wenn-id/velageist-forge) (Jira context to local coding-agent worktrees).
- Official and utility: [forge-sql-orm](https://github.com/forge-sql-orm/forge-sql-orm) (29 stars, pushed 12-08), [boxcee/forge-flux-deployments](https://github.com/boxcee/forge-flux-deployments) (FluxCD to Jira deployments, 12-07), [Atlassian Rovo example apps](https://developer.atlassian.com/platform/forge/example-apps-rovo/) (Jira Issue Analyst etc.), [Forge MCP hello world](https://developer.atlassian.com/platform/forge/build-a-hello-world-rovo-mcp/).
- Papers: searched only product/GitHub sources; no paper reviewed.
Note: repos were only listed, not read; their completeness and quality are unknown.

## 3. Gaps (what existing tools fail to do)
Evidence is a mix of listing contents and absence-of-feature in the sources above; treat as hypotheses to validate.
1. Decisions are stored but not enforced or linked to code and releases. Decision-log apps keep records and owners ([Decision Log for Confluence](https://marketplace.atlassian.com/apps/2435494237/decision-log-for-confluence) [S], [Decisions Helper](https://marketplace.atlassian.com/apps/1226380/decisions-helper-for-confluence) [S]); none in the results checks a PR, deployment, or new issue against a past decision ("we already decided not to do X"). Rovo's Decision Director only reviews decision documents ([agent list](https://support.atlassian.com/rovo/docs/atlassian-agents/)). Competitor [premise](https://github.com/gunalanmoorthy-dev/premise) is one early attempt.
2. Review/triage tools judge a single artifact. Rovo Code Reviewer checks code against the linked Jira work item ([Atlassian](https://www.atlassian.com/software/rovo-dev/code-review) [S]); Korekt checks ticket compliance [S]. Nothing found uses cross-record context: prior incidents on the same component, the Confluence design page, the owner who last touched it, open dependent issues.
3. Deployment awareness is metrics, not warnings. DORA apps compute frequency/lead time after the fact ([DevOps Metrics](https://marketplace.atlassian.com/apps/1055828654/devops-metrics-deployment-frequency-lead-time-for-jira) [S], [DeployBeat](https://marketplace.atlassian.com/apps/1209470682/deploybeat-dora-metrics-for-self-hosted-git-ci) [S]); a community post notes release frequency is not even native ([community](https://community.atlassian.com/forums/discussion/3176037/how-to-build-a-release-frequency-report-in-jira) [S]). A "what is about to ship that touches X, and who must know" view per audience (support, sales) is thin, but many 2026 repos attack it (section 2).
4. Duplicate detection is fragmented and low-adoption (PulseAI 1 install, AI Duplicate Detector, TicketIQ unsupported) and Rovo's Triage Agent already recommends duplicates, so a generic version is redundant.
5. Knowledge concentration (who is the only person who understands a component) is not covered by any Marketplace listing found; Sherlock Sync (2025 2nd place) covers code-to-docs only. Already contested by 3 repos above.
6. Agent governance: AI coding agents (Jira Coding Agent, Rovo Dev, third-party) generate work with no evidence trail tied to the issue; repos like proof-of-done and keyrook-shipgate start on this. Searched, no Marketplace app found.

## 4. Verdict for ideation
Software Teams is the most crowded track on GitHub as of today (release readiness, triage and incident each have 5+ visible entries). Prefer an angle where Jira/Confluence context drives an action no native agent does, and which a judge can see with seeded demo data in 5 minutes. If we enter, avoid: generic triage, generic PR-vs-ticket review, release-notes drafting, generic DORA.

Queries used: "Atlassian Marketplace Forge app AI code review Bitbucket Jira Rovo", "...smart issue triage AI duplicate detection...", "Jira deployment tracking release awareness Marketplace app DORA metrics Forge", "...decision log...", GitHub search "forge jira code review/deployment/triage/incident/tech debt" ("forge jira tech debt": no results).
