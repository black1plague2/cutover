# Research: Apps for Business Teams (marketing, sales, HR, finance, support, legal)

Date 8 Dec 2026. [S] = only seen in a search snippet. GitHub data from GitHub search API, 8 Dec 2026 (0 stars unless stated).

## 1. Existing products

### Atlassian native (redundancy risk)
- Rovo Service (JSM) builds HR onboarding journeys from process docs; Premium/Enterprise: [Atlassian community EA post](https://community.atlassian.com/forums/Jira-Service-Management-articles/Early-Access-Try-out-AI-powered-employee-onboarding-with-Rovo/ba-p/3193202) [S], [GA post](https://community.atlassian.com/forums/JSM-News-Discussions-articles/Rovo-Service-is-now-GA/ba-p/3214779) [S].
- Out-of-the-box agents relevant to business teams: Meeting Insights, OKR Generator, Brand Voice Crafter, Social Media Writer, Global Translator, Customer Insights, Transcript Insights Reporter, Request Resolver/Router/Service Request Helper (JSM), Decision Director: [list](https://support.atlassian.com/rovo/docs/atlassian-agents/).
- Marketing: Atlassian pushes Jira campaign projects + Rovo for briefs and summaries: [community guide](https://community.atlassian.com/forums/Teamwork-Collection-articles/How-to-run-a-marketing-campaign-from-kickoff-to-launch-using/ba-p/3183852) [S]. Legal: JSM legal intake: [Atlassian legal page](https://www.atlassian.com/teams/legal) [S].

### Marketplace apps
| Area | App | What it does / notes | Link |
|---|---|---|---|
| HR | Frank (2025 1st place Business) | People data in Jira+Confluence, onboarding templates create work items, Rovo for policy/leave Q&A. v2.6.0 Mar 2026 | [S](https://marketplace.atlassian.com/apps/792203801/frank-not-your-regular-hr-solution) |
| HR | TeamOps: Leave Management & Employee Onboarding | Leave, onboarding/offboarding checklists, Forge-native, Rovo agent with role-specific answers. v5.2.0 Apr 2026 | [S](https://marketplace.atlassian.com/apps/522828381/teamops-leave-management-employee-onboarding) |
| HR | Appvibe HR Onboarding Tracker | Free role checklists, few installs | [S](https://marketplace.atlassian.com/apps/1238425) |
| Sales | Atlas CRM (Avisi) | CRM inside Jira/Confluence, ~1,358 installs | [S](https://marketplace.atlassian.com/apps/1213313/atlas-crm-customers-and-sales-in-jira) |
| Sales | Mria CRM | Leads/opportunities, links Jira issues + Confluence pages to CRM records | [S](https://marketplace.atlassian.com/apps/4108768729/mria-crm) |
| Sales | Appfire Connector for Salesforce & Jira, HubSpot connectors | Sync data between CRM and Jira | [S](https://marketplace.atlassian.com/categories/sales-customer-relations) |
| Marketing | Marketing Campaign Analyzer (SaaSJet) | GA data + Jira, Rovo planning, 2 installs. 2024 winner Campaign Analyser is the same family | [S](https://marketplace.atlassian.com/apps/169879249) |
| Legal | Pact - Contract Management | Contract lifecycle as Jira issues with e-sign, Forge, 47 installs | [S](https://marketplace.atlassian.com/apps/1221110/pact-contract-management) |
| Legal | E-SignSeal | Forge-native contract execution in Jira | [S](https://marketplace.atlassian.com/apps/3560792011/e-signseal-contract-execution-for-jira) |
| Legal | Appvibe Contract/Legal Management | Compliance tracking and audit trails | [S](https://marketplace.atlassian.com/apps/1236504/appvibe-contract-management) |
| Approvals | Business Sign-off & Approval for Jira | Approvals without workflow redesign | [S](https://marketplace.atlassian.com/apps/1071447603/business-sign-off-approval-for-jira) |
| Finance | Budgety (2024 winner) | Rovo budget/cost agent | [winners 2024](https://www.atlassian.com/blog/developers/codegeist-2024-winners) |
| Decisions/RACI | Power Pack: RACI, Decisions, Risks & Sign-offs; Teamcision | Decision logs with options and outcome | [S](https://marketplace.atlassian.com/apps/1227148/teamcision-decision-making) |

Past winners in this track: Frank, Sidekick4All, File Field Cloud (2025); Campaign Analyser, Budgety, Team Stress Analytics (2024): see platform-and-winners.md.

### Startups / other tools
Not researched in depth: Productboard, Salesforce, HubSpot, Ironclad, Workday etc. are the category incumbents outside Atlassian; I did not open their pages. Only Marketplace connectors were searched.

## 2. GitHub: competing 2026 entries
- HR/people: no repo found for "forge jira onboarding" or "forge jira HR" (searched, none found). Frank is 2025 winner, so incumbent.
- Sales/customer impact: [Wamitinewton/Stakes](https://github.com/Wamitinewton/Stakes) (customers, deal value, support tickets on each work item, 11-26), [mythicwarchief/Codegeist2026-DealBridge](https://github.com/mythicwarchief/Codegeist2026-DealBridge) (sales-to-delivery, commitment governance, 12-08), [saisharandomakonda/kept](https://github.com/saisharandomakonda/kept) (warns support when an engineering change affects customers, 1 star, 11-23), [PRIEST099/the-advocate](https://github.com/PRIEST099/the-advocate) (customer claims, 12-08).
- Support: [ayoubdeh/returns-desk](https://github.com/ayoubdeh/returns-desk) (policy-checked refund triage, 12-06), [suhail1011/jira-plugin-ticket-response](https://github.com/suhail1011/jira-plugin-ticket-response) (LLM answers grounded in Confluence, 11-30), [TimeMist/overheard](https://github.com/TimeMist/overheard) (Steam reviews to Jira backlog, 12-08), [chatgptkrguide/tollgate-for-jira](https://github.com/chatgptkrguide/tollgate-for-jira) (scores requests against a Confluence SOW, 12-08).
- Legal/privacy: [trantai2911-ai/clauseguard-forge](https://github.com/trantai2911-ai/clauseguard-forge) (legal triage agent, 14 rules, MCP, 12-04), [its-janghoon/sidebar](https://github.com/its-janghoon/sidebar) (in-house legal second opinion, 11-14), [ritesh59697/thirty-jira](https://github.com/ritesh59697/thirty-jira) (GDPR/CCPA DSRs, 12-08), [arshdwani/rightful](https://github.com/arshdwani/rightful) (privacy requests in JSM, 11-24), [cyberhooman/regulator-clock](https://github.com/cyberhooman/regulator-clock) (12-06).
- Finance/procurement: [xianshishiyitouzhu-blip/spendpilot-forge](https://github.com/xianshishiyitouzhu-blip/spendpilot-forge) (SaaS renewal radar + MSA redliner, 12-06), [neimasilk/closeproof](https://github.com/neimasilk/closeproof) (evidence-checked month-end close, 11-18), [wadezigh96/Flitzr](https://github.com/wadezigh96/Flitzr) (finance guardrails, 1 star, 11-27).
- Official: [Atlassian Rovo example apps](https://developer.atlassian.com/platform/forge/example-apps-rovo/); forge-sql-orm (29 stars) is the most-starred relevant utility.
- Papers: none searched.

## 3. Gaps
1. Customer/revenue context never reaches the work item at the moment of prioritisation or change. CRM connectors sync records ([Appfire connector](https://marketplace.atlassian.com/categories/sales-customer-relations) [S], [Mria](https://marketplace.atlassian.com/apps/4108768729/mria-crm) [S]) but listings do not show per-issue "which promised deals/customers does this slip hit". Stakes, DealBridge, Kept are already attacking it, so execution quality matters.
2. HR/people tools stop at onboarding and leave: Frank, TeamOps, Appvibe are checklists and Q&A ([TeamOps](https://marketplace.atlassian.com/apps/522828381/teamops-leave-management-employee-onboarding) [S]). Nothing found links HR data to delivery context (coverage during absence, who knows what), only 'understudy' on GitHub touches it. HR data also cannot go into the Teamwork Graph connector ([module doc](https://developer.atlassian.com/platform/forge/manifest-reference/modules/teamwork-graph-connector/): "Don't store ... HR data").
3. Contracts are managed as workflow objects (Pact, E-SignSeal, Appvibe) but not checked against what was agreed elsewhere: Confluence SOWs, Jira scope, prior approvals. Competitors ClauseGuard, tollgate, sidebar cover parts. Gap: obligation tracking after signature (renewal dates, commitments vs delivered work); only SpendPilot touches renewals.
4. Marketing: Atlassian shows campaign templates and one low-adoption analytics app ([Marketing Campaign Analyzer](https://marketplace.atlassian.com/apps/169879249) [S]); no content-calendar+Rovo app found in my search ("searched, none found": "marketing campaign management Jira content calendar AI Rovo"). Closed by native Rovo brief generation partly.
5. Finance: Budgety (2024) is cost categorisation; month-end close, accrual evidence and approval trails in Jira are covered only by new repos (closeproof, Flitzr). Regulated finance belongs more to the Specialized track.
6. Decisions: decision logs exist but record-only. Business decisions (budget, vendor, hiring) are made in Confluence comments/Jira approvals with no "who approved what under which condition" graph. Teamwork Graph write could expose this; unexplored by Marketplace apps found.

## 4. Verdict
HR and Marketing appear least contested on GitHub today but have the strongest native/incumbent overlap (Frank won 2025; Rovo Service). Sales/customer-impact and legal/privacy are already visible in 4-5 entries each. Safest route is a cross-functional bridge with a clear named user, built on Jira + Confluence context rather than a single-department checklist.

Queries used: "Atlassian Marketplace HR onboarding Jira app Forge Rovo agent people ops", "...CRM sales Jira Confluence...", "...legal contract management Jira app approvals...", "...marketing campaign management Jira app content calendar AI Rovo"; GitHub: "forge jira onboarding" (none), "forge jira HR" (none), "forge jira marketing" (none), procurement, legal, sales, finance.
