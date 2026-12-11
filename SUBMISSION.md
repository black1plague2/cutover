# Submission pack: Codegeist 2026

Status: ready to paste (11 Dec), except the three links marked TO FILL. Nothing gets submitted without Garv's yes in chat.
The exact Devpost form fields are not public (BRIEF.md); the sections below follow the deliverables the rules list. Paste each block into the matching field.

## Short fields
- **Title:** Cutover
- **Tagline (12 words):** See which clinical trial sites are cleared to run the new protocol version.
- **Category:** Apps for Specialized Industries
- **Bonus prizes:** Best Agents (Rovo) first; also qualifies for Best app with Atlassian MCP. Best Marketplace app only if Garv submits the listing (docs/MARKETPLACE_LISTING.md). One bonus can win, so the write ups for all that apply are below.
- **Installation link:** TO FILL. Sharing is on (Sharing with anyone, 11 Dec). Garv copies the link from the developer console, Distribution, Installation link, Copy icon (the browser tool cannot read it).
- **Demo video:** TO FILL (YouTube, public, 2:03; upload only after Garv's yes)
- **Repo:** https://github.com/black1plague2/cutover (check it is public before pasting)
- **Marketplace listing or review ticket:** TO FILL, only if the listing is submitted
- **Built with:** Atlassian Forge, Jira, Confluence, Rovo, Rovo MCP, Forge Storage, Forge Queue, UI Kit, Node.js
- **Team:** Garv Bansal (solo)

## Description (paste as the main story)

### Inspiration
When a clinical trial protocol changes, every site has to switch to the new version, and they never switch on the same day. Sites work under different protocol versions for 215 days on average (Tufts CSDD, 2024). In that gap some sites follow the old rules and some follow the new ones, and that is where trial mistakes come from. Most teams still track the switch in spreadsheets and PDF checklists.

### What it does
Cutover turns a protocol amendment into tracked work inside Jira and Confluence.
* The team edits the protocol page in Confluence. Cutover compares the two versions clause by clause and cell by cell in the Schedule of Activities, so a small edit deep in a long page still shows up.
* Each change is sorted into a kind (eligibility, visit schedule, procedure, safety reporting, consent, administrative) with the rule that sorted it shown next to it. A person can override it.
* From an editable playbook, Cutover proposes the tasks each site needs. Nothing is created until a person clicks Approve plan; then the tasks appear in Jira.
* Every site has four gates: ethics approval, consent, training and systems. The readiness board shows which sites are cleared and how long sites have been on mixed versions.
* The gate follows the work: a visit issue booked at a site that is not cleared shows a warning on the Jira issue itself, and the Confluence page shows the amendment status in its byline.
* Ask the Cutover Analyst agent in Rovo "which sites can run the new version today?" and it answers from the same records as the board, with the open gates and Jira links.

### Who it is for
Study managers and clinical operations leads at research organisations, site networks and hospital trial units that already plan their work in Jira. The official protocol stays in the team's document system; Cutover works from the team's working copy in Confluence.

### How we built it
Cutover is one Forge app on the Node.js runtime with no outside servers and no outside AI. The comparison and the sorting are plain code with tests (133 tests), so the same input always gives the same answer. Records live in Forge storage. Jira tasks are created through a Forge queue in batches and are safe to retry. A Confluence page update trigger picks up a new protocol version within seconds, a Jira issue trigger and a daily scheduled trigger keep the gates current, and the board, issue panel and byline are UI Kit screens.

### Challenges
Reading a long protocol table cell by cell without false alarms; keeping chat and board in step (both now read the same stored records); and making every write action check the user's Jira permission first.

### What we are proud of
A person stays in control at every step, the app explains every decision it makes, and everything stays inside Atlassian. No participant data is ever stored.

### What is next
More gate types per country, a link to the team's document system for the signed protocol, and Teamwork Graph links between amendments, sites and people.

## How it meets the main technology requirement (paste)
Cutover is built entirely on Atlassian Forge (manifest.yml in the repo, Node.js runtime) and integrates Jira, Confluence and Rovo. Forge modules used:
* jira:projectPage: the Cutover board (changes, plan, playbook, site readiness).
* jira:issuePanel: the protocol change on a task, or the warning on a visit at an uncleared site.
* confluence:contentBylineItem: protocol version and amendment status on the page.
* trigger: Confluence page updated, Jira issue created and updated.
* consumer (Forge queue): creates the Jira tasks in batches.
* scheduledTrigger: a daily readiness sync.
* rovo:agent: the Cutover Analyst, with seven action modules.
* rovo:mcp: six read only tools on the Atlassian MCP server.
Data is kept in Forge storage only. The app declares no egress and calls no outside service.

## Bonus write ups

### Best Agents (Rovo)
The Cutover Analyst is a rovo:agent with seven action modules: list protocol changes, get site readiness, list open gates, explain a change, propose a plan, list visits at risk, and post a reminder on an overdue Cutover task. Six actions only read. The reminder is the one action that writes: it runs as the user, only after Rovo asks them to confirm, and only for users who can create issues in the project. Every answer comes from the same stored records as the board, so chat and screen never disagree, and the agent cites Jira keys so the answer can be checked. The actions are ordinary rovo:action modules, so other Rovo agents in Studio can call them as tools too.

### Best app with Atlassian MCP
Cutover ships a rovo:mcp module that puts six read only tools on the Atlassian MCP server: what changed, site readiness, open gates, explain a change, propose a plan and visits at risk. A team's own AI client (for example Claude or a custom agent) can ask the same questions as the Rovo agent, with the user's own Jira permissions applied. The write action is deliberately left out of MCP. An open source skill file (docs/skill.md in the repo) tells a third party agent what each tool does and when to call it.

### Best Marketplace published app (only if the listing is submitted)
Cutover is submitted for listing on the Atlassian Marketplace as a free Forge app that runs on Atlassian (no egress, Forge storage only). Listing or review ticket: TO FILL.

## Judge setup instructions (paste)
Everything uses fictional sample data. You need an Atlassian Cloud site with Jira and Confluence (the Codegeist sites from `forge site provision` have both, plus Rovo) and site admin rights.
1. Install Cutover with the installation link above. Choose your site, install into Jira, then click Connect Confluence when asked.
2. Open any Jira project you can create issues in and click Cutover in the project sidebar.
3. Click Load sample study and pick a Confluence space. This creates a fictional protocol page (v1.0), 4 trial sites and 5 visit issues.
4. Click Publish sample v2.0. (Or edit the protocol page in Confluence yourself and publish; Cutover picks it up within a few seconds.) Review the 6 changes and the plan, then click Approve plan and confirm.
5. Open a Visit issue for site S02 (for example "Visit 3 at S02 Madrid"). If the Cutover panel is not shown, open the issue's app menu next to the title and choose Cutover once. The panel shows the site is not cleared and which gates are open. Move all of site S01's Cutover tasks to Done and click Refresh status: S01 turns Cleared and the heading reads "1 of 4 sites cleared for v2.0".
6. Rovo: open Rovo chat, choose the Cutover Analyst agent and ask "Which sites can run the new protocol version today?"
7. MCP (optional): an admin opens Atlassian Administration, Apps, Sites, your site, Connected apps, View app details on Cutover, and turns on "Expose tools to MCP compatible apps". Then add https://mcp.atlassian.com/forge/<app-id> as a remote MCP server in your client and sign in. docs/skill.md explains the tools.
If tasks still say "Creating tasks", click Refresh status after a few seconds. Full guide: docs/JUDGE_SETUP.md in the repo.

## Requirement checklist (from BRIEF.md and rules)
- [x] Built on Forge: manifest.yml + Forge modules (above)
- [x] Integrates Jira, Confluence and Rovo
- [x] Created after 27 Oct 2026 (repo history starts 8 Dec)
- [x] Installation link created via "start sharing your app" (distribution) and tested on a second site or account: 11 Dec, production 2.1.0, installed from the link on a new site under a second account; judge steps 1 to 5 passed (see docs/TEST_LOG.md). Earlier note: in the developer console and a second site (Garv)
- [ ] Runs consistently; behaves exactly as shown in the video and description: recheck on the second site
- [x] Judge instructions cover every configuration step and integration
- [~] Video under 5:00 (2:03), shows the real app inside Jira and Confluence, calls out Forge and the bonus features; public YouTube upload waits for Garv's yes
- [ ] No copyrighted music or third party trademarks without permission: confirm the music licence in video/ before upload
- [x] Text description of features
- [x] Tech requirement explanation
- [x] Category and bonus write ups ready
- [x] All materials in English
- [x] No third party APIs or SDKs beyond Atlassian's own
- [x] No secrets in the repo (secret scan before every push)
- [x] Figures quoted are checked (docs/FACTS.md)

## Final checks
- Final smoke test (fresh install from the link on a clean site): pass on 11 Dec for steps 1 to 5; Rovo (step 6) not available on that plain site, checked on the Codegeist site instead
- Approved by Garv: no
- Confirmation URL:

## Devpost draft status (11 Dec, filled in Chrome)
Draft: https://devpost.com/submit-to/31572-codegeist-2026-build-with-context-ship-with-confidence/manage/submissions/1345428-cutover/project-overview
- Done: name, pitch, thumbnail (deck/thumbnail-3x2.jpg), story (deck/devpost-story.md), built with tags, repo link, 10 gallery slides, submitter type Individual, country India, Canada N/A, organization N/A, start date 8 Dec 2026, New, install link (pasted from the console), testing steps, app id, tech requirement, category Specialized Industries, why this track, bonus Best Agents (Rovo), Forge experience, AI tools, skills "A lot", likely to use again "Very likely".
- Garv's to do: upload the video to YouTube as Public and paste the URL in Project details; tick the three eligibility declarations in Additional info; review the two opinion answers; then the final Submit (terms checkbox).

## YouTube upload text
- File: video/renders/cutover.mp4 (2:03, 1080p)
- Title: Cutover: see which clinical trial sites are cleared for the new protocol (Codegeist 2026)
- Description:
  Cutover is an Atlassian Forge app for clinical trial teams. When a protocol changes, it compares the Confluence protocol page clause by clause, proposes per site tasks in Jira, shows which sites are cleared on a readiness board, flags visits at sites that are not cleared, and answers in Rovo chat. Built for Codegeist 2026. All data shown is a fictional sample.
  Code: https://github.com/black1plague2/cutover
- Visibility: Public (Devpost does not accept unlisted). Not made for kids.
- 11 Dec: video published public at https://youtu.be/JSvUSONq9FM (Garv's yes), YouTube checks found no issues; video URL and Garv's three declarations saved on Devpost. Devpost shows 4/5; only the final Submit (terms checkbox) is left, waiting on Garv's yes.
- 11 Dec: SUBMITTED on Devpost with Garv's yes. Confirmation: https://devpost.com/software/cutover-wag4vp
