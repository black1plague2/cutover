# Hackathon brief: Codegeist 2026 (Atlassian Forge)

Source URL: https://codegeist2026.devpost.com/ | Fetched: 2026-12-08 (built-in browser, not logged in to Devpost)

## Pages read
- Overview `/` (challenge, requirements, prizes, judging criteria with weights)
- Rules `/rules` (full official rules)
- Resources `/resources` (dev setup, sample apps, docs, help forum)
- Updates `/updates` (5 posts, newest "tips for your demo video", 8 Dec 2026)
- Project gallery `/project-gallery` (not published yet, so no submission-form questions visible there)
- Participants: 8,699 registered (tab label only)

## Deadlines
- Submission deadline: Tue 22 Dec 2026, 12:00 pm Pacific = 20:00 UTC = **Wed 23 Dec 2026, 01:30 IST** (Devpost header confirms "Dec 23, 2026 @ 1:30am GMT+5:30").
- Registration closes at the same time.
- Judging: 5 Jan to 3 Feb 2027. Winners around 15 Feb 2027.
- No separate prototype deadline.
- Today 8 Dec: about 14 days left.

## Stages / rounds
- Stage 1: pass/fail. Fits the theme and really uses the required Atlassian APIs/SDKs.
- Stage 2: five criteria, 20% each (below).

## Prizes ($120k+)
- Per category (3 categories): 1st $15,000 (+2 Team 2027 AMER tickets, blog, Williams Racing swag), 2nd $8,000, 3rd $5,000.
- Bonus prizes, 6 winners each, $1,500:
  - Best Agents (Rovo/Assignable): `rovo:agent`, `rovo:agentConnector` (Forge Remote Agents, A2A), or reusable `rovo:skill` / `rovo:action` modules other agents call as tools.
  - Best app with Atlassian MCP: `rovo:mcp` module exposing tools via the Atlassian/Rovo MCP server; can ship with open-source skill.md files for third-party agents.
  - Best Teamwork Graph integration: pushes data into the graph and/or reads from the Teamwork Graph API.
  - Best Marketplace published app: listed or submitted for listing (give listing link or review ticket link). Tip from updates: submit listing early.
- Participation: Atlassian swag pack to first 300 eligible submissions.
- One submission can win at most one Grand Prize + one Bonus Prize.

## Tracks (categories)
1. Apps for Software Teams: code reviews, deployment awareness, smart issue triage.
2. Apps for Business Teams: marketing, sales, HR, finance, support, legal.
3. Apps for Specialized Industries: healthcare, finance, manufacturing, automotive, other expert fields.
Theme: use Teamwork Graph–style context (goals, work, people, decisions) so teams "ship with confidence".

## Rules (must / must-not)
- MUST be a Forge app (manifest + at least one Forge module) that integrates at least one of Jira, Confluence, JSM, Bitbucket, Teamwork Graph, Rovo.
- New, or an existing app rebuilt/updated on Forge after 27 Oct 2026.
- MUST install in a judge's test environment via an **installation link** (Forge "start sharing your app" / distribute) and run consistently, behaving as shown in the video.
- Detailed setup/config instructions for judges.
- Third-party SDK/API use must be licensed. Open source allowed if you build on top of it.
- English materials (or translations).
- Not built with financial or preferential support from Atlassian/Devpost.
- Multiple submissions allowed if substantially different.

## Mandatory tech / APIs
- Atlassian Forge (Node 20+, `@forge/cli`), free Atlassian Cloud Developer licence.
- `forge site provision` gives a free 90-day dev site with Jira, Confluence, JSM, Rovo Enterprise, Studio and seeded demo data. Only one active site per account. Install with `forge install --demo-site`.
- Forge LLMs are optional, off by default, billed per call, and Codegeist gives NO credits for them. Organisers suggest Rovo for most AI use cases (no cost to us).

## Banned tech
- NOT STATED. No ban on outside AI; external calls through Forge `fetch` are allowed but may lose the "Runs on Atlassian" badge, so prefer Rovo / native.

## Judging criteria (each 20%)
- Technological Implementation: real, non-trivial, not a wrapper or one hardcoded path.
- Design: complete, coherent product experience.
- Potential Impact: specific real problem, real audience, solution shown to work.
- Innovation/Idea: novel, differs from existing concepts (Marketplace check needed).
- Presentation: video shows it working end-to-end; problem, user and why it matters are clear.
- Tie-break order: the criteria order above.

## Eligibility
- Age of majority where you live. India is eligible (not in the excluded list). Individuals, teams, organisations.
- Excluded: Brazil, Quebec, Russia, Belarus, Crimea, Cuba, Iran, North Korea, Syria, Sudan, Myanmar, OFAC lists, Atlassian/Devpost staff and families, judges.

## Team size
- NOT STATED (no limit given). Teams appoint one Representative.

## Deliverables / submission form
- Installation link for judges + setup instructions.
- Demo video under 5 min, public on YouTube, shows real app inside the Atlassian product, calls out Forge use and bonus-prize features, no unlicensed music/trademarks.
- Text description of features.
- Explanation of how it meets the main technology requirement.
- Category + bonus prize selection, with a write-up for each bonus prize.
- Marketplace link or review ticket (only for that bonus).
- Repo: NOT STATED as required (we will still keep one, with README).
- PPT/deck: NOT required.
- Deployed link: the installation link is the deployed link.
- Exact Devpost form fields: NOT STATED publicly (gallery unpublished); ask Garv for the form.

## Contacts / help
- Atlassian Developer Community, tag `codegeist-2026`.
- Devpost support: support@devpost.com; "Email the hackathon manager" link on overview.
- Recordings: Build Session https://youtu.be/6h-utBbScWE ; Forge Remote Agents session (3 Dec).

## Local environment check (8 Dec)
- Node v26.4.0, npm 11.17.0: OK (needs 20+).
- **`forge` on PATH is Foundry (Ethereum toolkit, `~/.foundry/bin/forge.exe`), NOT Atlassian Forge.** Atlassian `@forge/cli` is not installed. After `npm i -g @forge/cli`, call it by its npm-global path (or a `aforge` alias) so the two don't clash.
- `forge login` needs Garv's Atlassian email + API token: Garv types these himself.

## GO / NO-GO
**GO.** Reasons: India eligible; solo allowed; free dev site with Rovo Enterprise and seeded data; 14 days is enough for a focused Forge app; the Specialized Industries (healthcare) category plays straight to Garv's clinical/neurorehab background and is likely less crowded than Software Teams; Rovo agent + MCP bonus is reachable from the same codebase. Risks: big field (8.7k registered), Forge CLI name clash, Rovo/MCP modules are newer (docs churn), overlaps with Twilio/QNX/SLAY HACKS work in the same fortnight.
