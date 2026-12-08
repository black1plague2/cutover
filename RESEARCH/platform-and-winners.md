# Platform capabilities, past winners, native-feature redundancy (as of 8 Dec 2026)

Link convention: plain link = page was fetched and read. [S] = only seen in a search snippet.

## 1. Past winners

### Codegeist 2025 "Atlassian Williams Racing Edition" ([winners post](https://www.atlassian.com/blog/developer/meet-the-winners-of-codegeist-2025-atlassian-williams-racing-edition))
The post gives short descriptions only, no judge commentary. "Why" lines below are Atlassian's own one-liners.

| Track | 1st | 2nd | 3rd |
|---|---|---|---|
| Software Teams | Secure Notes for Jira (sensitive notes/credentials/runbook context inside Jira with access control + audit) | Sherlock Sync (links code and docs so undocumented knowledge becomes searchable docs) | AI Backlog for Jira (AI prioritising/refining issues) |
| Business Teams | Frank (people/HR data in Jira+Confluence, HR-safe permissions, onboarding docs to tasks, Rovo Q&A) | Sidekick4All (Jira + calendar alignment for standups/releases) | File Field Cloud (file/attachment management) |
| Specialized Industries | FleetOps (structured fleet incident reporting + stakeholder response, Rovo) | YardMaster (yard/logistics visibility, Rovo) | Compliant Workflows for Jira (compliance guardrails in workflows) |

Bonus prizes 2025:
- Best Runs on Atlassian (data stays on Atlassian): Graph Goose, Asset QR Manager, Immutable Ledger for Jira, Manufacturing 3D Visualizer, PitStop, File Field Cloud.
- Best Rovo Apps (agents/actions): AI Backlog for Jira, FleetOps, Frank, Sidekick4All, Smart Data Generator for Jira, YardMaster.
- Best Rovo Dev (Rovo Dev used to build): Sync for Confluence, Risk Manager, EpicStory, PitstopX, Rovo Autonomous Team Orchestrator, DevOps Commander.

Pattern: 4 of the 9 podium apps are also Rovo-bonus winners; podium apps are narrow, vertical, permission/audit-flavoured Jira apps (secure notes, HR-safe permissions, compliance guardrails, immutable ledger), not generic "AI summarise" apps. Specialized Industries winners were operational/logistics (fleet, yard), not healthcare.
Webinar with 1st-place teams exists ([S] [community](https://community.atlassian.com/forums/App-Central-articles/Exclusive-Webinar-%F0%9D%97%9C%F0%9D%97%BB%F0%9D%98%80%F0%9D%97%B6%F0%9D%97%B1%F0%9D%97%B2-%F0%9D%97%96%F0%9D%97%BC%F0%9D%97%B1%F0%9D%97%B2%F0%9D%97%B4%F0%9D%97%B2%F0%9D%97%B6%F0%9D%98%80%F0%9D%98%81-%F0%9D%9F%AE%F0%9D%9F%AC%F0%9D%9F%AE%F0%9D%9F%B1-How-the-winners-built-on/ba-p/3203319)); no recording URL found.

### Codegeist 2024 ([winners](https://www.atlassian.com/blog/developers/codegeist-2024-winners))
- Teamwork Foundations: Images for Confluence; File Approvals for Jira; JiraDoc AI (Rovo to turn Jira into docs).
- World-Class Software Dev: Compass Whiteboard; Integrate with AWS for Jira; Flowsense.
- High-Velocity Service Mgmt: Runbook Rabbit (Rovo, runbook next steps); Apwide Booking (Rovo booking agent); SLA Insights for JSM.
- Executive Strategy: Campaign Analyser (GA + Jira + Rovo); Budgety (Rovo finance agent); Team Stress Analytics.
- Bonuses: Runs on Atlassian (Compass Whiteboard, Team Stress Analytics, Projects Insight Edge, File Approvals); Connect-to-Forge; Rovo (Budgety, Runbook Rabbit, Campaign Analyser).

### Codegeist Unleashed 2023 ([winners](https://www.atlassian.com/blog/development/codegeist-unleashed-2023-winners))
Page lists names, no reasons. Developer Experience: Ada AI, Junebug (AI security for Bitbucket), TLDR This Issue. Collaboration: Tably (Confluence pages as databases), videoloGGy, Nutshell for Confluence. Data-Driven Insights: Gomood (also audience Stage Show winner), ConnieAI, AI Feedback Analyzer. Unranked: Responsible AI, Storytelling, Best of Region.

### What should shape our idea
- Winners are focused, finished, permission-aware apps for a named user (HR admin, fleet manager, QA lead), not broad AI wrappers. 2024 and 2025 both rewarded Runs-on-Atlassian (no egress): keep data in Forge storage/SQL, avoid external fetch.
- Rovo agents pair with a real workflow object (risk, booking, onboarding), not a chat-only bot.
- 2026 field is already crowded in some niches (see section 4 and the category files).

## 2. Forge capabilities in Dec 2026 and feasibility

Judge environment: Atlassian staff confirmed on the community that judges use the same Forge demo sites (which include Rovo), Forge LLM works on them, and the install link is not tied to a specific site so demo-site expiry is not a worry ([thread](https://community.developer.atlassian.com/t/codegeist-2026-will-judges-test-sites-have-rovo-enabled-and-is-the-forge-llm-module-available-on-them/103823), 11 Nov 2026). Open items there: whether a judge needs an admin step to install a `rovo:agent`, whether to fall back when Rovo is missing, and whether LLM cost during judging is billed to us.

CRITICAL: the plain free developer site (not the demo site) often shows NO Rovo chat/agents. Reports: [thread 1](https://community.developer.atlassian.com/t/rovo-chat-agents-not-available-on-free-developer-site-for-codegeist-2026/103526), [thread 2](https://community.developer.atlassian.com/t/forge-rovo-agent-installed-but-rovo-not-visible-on-free-dev-site-codegeist-2026/103668) [S]. Workaround: `forge site provision`, `forge deploy`, `forge install --demo-site` (Enterprise Jira/Confluence/JSM/Rovo, 90 days, one per account). Our BRIEF already specifies this. Test everything on the demo site only.

| Capability | Doc | Maturity | Gotchas |
|---|---|---|---|
| `rovo:agent` | [doc](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-agent/) | No label on page (effectively GA; `skills` property is Preview) | Atlassian screens agents (AUP) and may block deploy. Agent only sees data in the installed workspace. From 5 Jan 2027, `app.rovo` metadata required for rovo modules (deployments blocked otherwise; our window ends first but include it). Name max 30 chars. |
| `rovo:action` | same page, separate module | Same as agent | Actions are the tools agents/skills/MCP call. Max 50 tools per MCP module. |
| `rovo:skill` | [doc](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-skill/) | Preview | SKILL.md based; no scripts, no skill-to-skill deps, no explicit invocation (agent picks by description). Not stated whether Marketplace/install-link installs work; test with a second account. |
| `rovo:mcp` | [doc](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-mcp/) | Preview. External-client testing opened 5 Oct 2026 per staff ([thread](https://community.developer.atlassian.com/t/external-ai-access-and-teamwork-graph-integration-for-forge-apps/102929)) | No EAP signup or allowlist mentioned. Endpoint `https://mcp.atlassian.com/forge/<appId>`. External exposure is OFF by default: a site/org admin must enable it per site (Admin > Connected apps > "Expose tools via external MCP endpoint"); OAuth 2.1. Staff say the site does not need Rovo licensed for external clients. One MCP module per app. Judge would need admin rights on their site to try it externally; inside Rovo Studio custom agents it works without that. Isolated Cloud unsupported (unanswered). |
| `rovo:agentConnector` (Forge Remote Agents, A2A 1.0) | [doc](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-agent-connector/) | Page has no label; A2A "now GA" per community post [S](https://community.atlassian.com/forums/discussion/3274964/now-ga-connect-any-third-party-ai-agent-to-rovo-with-a2a) | Jira only. Needs a hosted external A2A server (JSON-RPC) reachable by judges 24/7 through Feb 2027, plus `remotes` + `endpoint`; so NOT "Runs on Atlassian". Sync timeout 55 s. In non-prod environments the invoking user must be an app contributor (judge is not): deploy to production. No documented way to send API-key headers [S](https://community.atlassian.com/forums/discussion/3317252/rovo-agentconnector-a2a-how-do-we-pass-an-api-key-or-other-headers-to-the-external-agent). Highest feasibility risk of the four. |
| Teamwork Graph read API | [overview](https://developer.atlassian.com/platform/teamwork-graph/ways-to-integrate/) | Preview | Needs org-admin to install (broad org scopes; [limitations](https://developer.atlassian.com/platform/teamwork-graph/limitations-and-considerations/)). Curated or persisted Cypher queries only for new apps. Only for apps installed in Jira or Confluence. Schema may change. A judge installing via link needs org admin on their (demo) org; fine on a demo site where they are admin. |
| Teamwork Graph write (`graph:connector` + `@forge/teamwork-graph`) | [module](https://developer.atlassian.com/platform/forge/manifest-reference/modules/teamwork-graph-connector/), [blog](https://www.atlassian.com/blog/development/building-teamwork-graph-connectors-forge) | GA per blog (25 Jun 2026); older SDK docs still say EAP | Jira-installed only. Ingestion does not start itself (admin configures a Connection, you schedule via `taskRunner`); `setObjects` max 100 per call; no emails/HR/regulated health data allowed. A connector for external data needs `permissions.external.fetch.backend` (affects Runs on Atlassian). Forge SQL records to graph objects said not to affect that badge. Seeded demo data would need a judge-side admin "Connect" step: put it in the setup guide. |
| Forge LLM | [pricing](https://developer.atlassian.com/platform/forge/runtime-reference/forge-llms-api-pricing/), [GA blog](https://www.atlassian.com/blog/development/forge-llms-api-is-now-ga-heres-how-you-can-build-ai-native-apps-on-atlassian) [S] | GA | Billed to us, no free quota, cannot be capped at Developer Space level ([thread](https://community.developer.atlassian.com/t/who-is-billed-for-rovo-credits-when-a-forge-rovo-agent-runs/103666)). Sonnet 5.5 $2/$10 per 1M tokens, Haiku 5.5 $0.50/$2.50. Adding `llm` module forces a major version and admin approval on update. Rovo agent usage burns the installing site's credits, not ours: prefer Rovo for AI, Forge LLM only where deterministic code needs a model. |
| Forge Realtime | [doc](https://developer.atlassian.com/platform/forge/realtime/) [S] | GA ([announcement](https://community.developer.atlassian.com/t/forge-realtime-is-now-generally-available-ga/101571) [S]) | Frontend must subscribe; functions only publish. Tokens now have separate subscriber/publisher roles. |
| UI Kit vs Custom UI | [client-side UI Kit](https://developer.atlassian.com/platform/forge/client-side-ui-kit/) [S] | Both GA | UI Kit stays Runs-on-Atlassian friendly and renders natively. Custom UI = React in iframe, more freedom (graphs, timelines) but heavier. Judges score Design 20%; a Custom UI visual is easier to make memorable. |

Dates worth remembering: 5 Jan 2027 `app.rovo` requirement (see rovo:mcp and rovo:skill pages); Forge changelog last read 8 Dec shows nothing new on Rovo ([changelog](https://developer.atlassian.com/platform/forge/changelog/)).

Feasibility verdict on a judge-installed demo site: rovo:agent/action/skill and Forge LLM are fine; Teamwork Graph and rovo:mcp work but require an admin action by the judge (enable external MCP / configure connection) so show them in the video and also make the in-product path work without them; agentConnector needs external hosting and is the riskiest.

## 3. Native Atlassian features that can make an idea redundant

- Rovo Dev (GA; CLI, Bitbucket/GitHub, VS Code GA Feb 2026) and Rovo Dev Code Reviewer, which checks PRs against Jira acceptance criteria; from 3 Dec 2026 moves to Rovo credits inside Jira/TWC subscriptions ([licensing](https://www.atlassian.com/licensing/rovo-dev) [S], [GA post](https://community.atlassian.com/forums/discussion/3125394/rovo-dev-is-now-generally-available) [S]). A Rovo Dev agent also runs inside Jira (work item to merge-ready PR) [S].
- Out-of-the-box Rovo agents ([list](https://support.atlassian.com/rovo/docs/atlassian-agents/); undated, 27 agents): Jira Coding Agent, Jira Triage Agent (next steps, field updates, duplicates), Work item Organizer, Work item Planner, Blocker Checker, Readiness Checker, Bug Report Assistant, Release Notes Drafter, Jira Theme Analyzer, Jira Delivery Agent, Progress Tracker, Decision Director (DACI doc review), Meeting Insights (Loom), Content Reviewer, Product Requirements Guide, OKR Generator, Ops Expert (on-call/incidents), Service Request Helper, Request Resolver, Request Router (JSM), Customer Insights, Transcript Insights Reporter, Brand Voice Crafter, Social Media Writer, Global Translator, User Manual Writer, Rovo Expert.
- Rovo Service (JSM; HR onboarding journeys, Premium/Enterprise; GA per [community](https://community.atlassian.com/forums/JSM-News-Discussions-articles/Rovo-Service-is-now-GA/ba-p/3214779) [S]) and Rovo AI onboarding EAP [S].
- Team '26 ([post](https://www.atlassian.com/blog/company-news/rovo-team-26)): Rovo Studio GA, agent automations, custom app creation in Studio (scaffolds Forge apps), Teamwork Graph tools in Rovo MCP Server, Teamwork Graph CLI, Max mode (EAP), admin guardrails/audit. Code Intelligence in Rovo is EAP and Agents in Jira GA per [founder update](https://www.atlassian.com/ru/blog/company-news/founder-update-team-26) [S].
- Atlassian Rovo MCP server GA (reads/writes Jira/Confluence for any agent: [blog](https://www.atlassian.com/blog/rovo/atlassian-rovo-mcp-ga) [S], [tools](https://support.atlassian.com/atlassian-rovo-mcp-server/docs/supported-tools/) [S]). A generic "MCP for Jira" is redundant; domain-specific tools are not.
- Atlassian Triage Assistant use case [S](https://www.atlassian.com/software/rovo/use-cases/triage-assistant).
- Implication: generic issue triage, PR-vs-ticket review, release notes, sprint planning, meeting-notes-to-tasks and duplicate detection are all native. Differentiate on a domain object model, regulated evidence, or cross-record reasoning Atlassian does not ship.

## 4. Signal: other Codegeist 2026 entrants already public on GitHub
Public repos tagged Codegeist 2026 (GitHub search, 8 Dec) show saturation in: release readiness/deploy risk, Jira triage, incident/postmortem, IEC 62304/ISO 14971/Part 11 traceability, CAPA/8D, privacy/regulatory clocks, decision logs. See each category file for repos. Rehab/physiotherapy, hospital rostering/ops and clinical-trial protocol deviations had no matching repo in my searches.
