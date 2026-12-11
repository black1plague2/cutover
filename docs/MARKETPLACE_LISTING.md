# Marketplace listing pack (Cutover)

Prepared for Garv to review and submit himself. Nothing here has been submitted.
Field limits change; check each one against the form when you paste.

## Before the form (Garv only)
1. A Marketplace partner (vendor) profile: https://marketplace.atlassian.com/manage/vendors/create . This accepts the Marketplace partner agreement, so it is your call.
2. The app must be deployed to **production** (`aforge deploy -e production`) and distribution set to sharing on in the developer console before a listing can link to it. Status 11 Dec: production was last deployed 9 Dec, before the 10 Dec UI round, so it needed a fresh production deploy. Done 11 Dec (version 2.0.0).
3. Open risk: `rovo:mcp` is a Preview module. If the listing review rejects Preview modules, the fallback is a second listing build without the `rovo:mcp` block (the Rovo agent and actions stay). Decide when we see the review result.
4. **Clash with the install link (seen in the developer console, 11 Dec):** once an app is submitted for a Marketplace listing (or has a licence in its manifest) it can no longer be shared by installation link. The judges need the link, so a listing would have to be a separate copy of the app (new app id, same code), listed under its own name. Decide before submitting a listing.
5. Bonus rule (BRIEF.md): the listing only has to be *submitted*; the Devpost form takes the listing link or the review ticket link. Submit early, review takes days.

## Core fields

| Field | Text |
|---|---|
| App name | Cutover |
| Tagline | See which trial sites are cleared to run each protocol version |
| Hosting | Cloud, Forge. Runs on Atlassian (no egress, Forge storage only) |
| Products | Jira (required), Confluence (optional) |
| Categories | Project management; Workflow; Compliance (pick the closest offered) |
| Pricing | Free |
| Keywords | clinical trials, protocol amendment, site readiness, change management, Rovo agent, MCP |

### Summary (short description)
When a clinical trial protocol changes, Cutover compares the two versions of the Confluence page, proposes a per site task plan in Jira, and shows which sites are cleared to run the new version.

### Full description
Protocol amendments are routine in clinical research, and every site has to switch to the new version on its own timeline. While the switch is under way some sites follow the old rules and some follow the new ones. Teams usually track this in spreadsheets.

Cutover turns the switch into tracked work inside Jira and Confluence:

* **Clause and table diff.** Cutover compares the old and new protocol page section by section and cell by cell in the Schedule of Activities. It does not guess with AI; the same input always gives the same result.
* **Explained classification.** Each change is sorted into eligibility, visit schedule, procedure, safety reporting, consent or administrative, with the rule shown. Anyone who can create issues in the project can override it.
* **Editable playbook.** Your team decides which tasks each kind of change needs at each site.
* **Human approval.** Cutover proposes the plan; a person approves it before any Jira issue is created.
* **Site readiness board.** Every site has four gates: ethics approval, consent, training and systems. The board shows which sites are cleared and for how long sites have been on mixed versions.
* **Visit flag.** A visit issue booked at a site that is not yet cleared shows a warning on the issue itself.
* **Rovo agent and MCP tools.** Ask "which sites can run v2.0?" in Rovo, or call the same read only tools from an MCP client. They read the same records as the board. The agent can also list visits at risk and, after you confirm, post a reminder on an overdue task.

Cutover stores no participant data and is not a validated GxP system; it tracks operational readiness work.

### Highlights (3, each with a screenshot)
1. **Every change, sorted and explained.** Title: "Know exactly what changed". Text: "Each change in the protocol page is listed with its type and the rule that sorted it. Override any of them." Image: `docs/listing/1-changes.png`
2. **One board for every site.** Title: "See who is cleared". Text: "Ethics, consent, training and systems for every site on one board, with the time sites have spent on mixed versions." Image: `docs/listing/2-board.png`
3. **Ask Rovo.** Title: "Ask in plain words". Text: "The Cutover Analyst agent answers which sites can run the new version and which visits are at risk, from the same records as the board." Image: `docs/listing/3-rovo.png`

Extra screenshots (same folder, in this order): `4-plan.png` (plan review before approval), `5-issue.png` (visit flag on the Jira issue), `6-confluence.png` (the protocol page in Confluence).

Screenshot spec: all six are 1840 x 900 PNG, made 11 Dec from the real app footage (the screens after the 10 Dec UI round, pointers and scrollbars removed), scaled to fit on a light grey margin. Check the size against the form when you upload. The sample study shown is fictional.

### Optional line for the full description
"Sites work under different protocol versions for 215 days on average (Tufts CSDD, 2024)." Checked, see docs/FACTS.md. Use no other figure.

## Links
| Field | Value |
|---|---|
| Documentation | GitHub repo README + docs/JUDGE_SETUP.md (link after the public push) |
| Privacy policy | docs/PRIVACY.md in the public repo |
| Support | GitHub Issues on the public repo |
| End user terms | Atlassian standard (choose the default option in the form if offered) |

## Privacy and security tab (answers)

| Question | Answer |
|---|---|
| Does the app store data outside Atlassian? | No. All data is in Forge hosted storage (Key Value Store). |
| Does the app send data to external services (egress)? | No. The manifest declares no external fetch or remotes. |
| Does the app use outside AI or LLMs? | No. The Rovo agent runs on Atlassian Rovo; the diff and classification are deterministic code. |
| Personal data processed | None stored. Atlassian account IDs are only read in place from Jira (permission checks, issue fields); since 2.1.0 (11 Dec) the approver's account ID is checked but not saved. No participant or health data is requested or stored. |
| What end user data is stored | Study setup (page id, project key, site list), the computed amendment diff, the plan items and their Jira issue keys, the editable playbook. |
| Data residency | Forge hosted storage only, no egress. Atlassian marked this version eligible for Runs on Atlassian (deploy, 9 Dec). Confirm the residency answer in the form before submitting. |
| Data retention / deletion | Data is removed when the app is uninstalled (Forge storage). Users can also clear a study with "Reset study" in the app. |
| Logging | Forge platform logs only; the app logs no page content or personal data. |
| Encryption | Handled by Forge hosted storage (in transit and at rest). |
| Access control | Write actions run only after the app checks the user has Create issues permission in the project; read actions check the user can view the project. Rovo actions re check access as the user. The one Rovo action that writes (a reminder comment on an open Cutover task) runs as the user, after Rovo's confirmation, only for users with Create issues, and is not exposed over MCP. |
| Scopes and why | storage:app (app records), read:jira-work and write:jira-work (create and update plan issues, read visit issues), read:jira-user (permission checks), read:page:confluence, read:space:confluence and read:confluence-content.summary (read protocol page versions; the page update trigger needs the last one), write:page:confluence (the sample study creates its sample protocol page). |
| Security contact | Garv to fill (an email you are happy to publish) |
| Vulnerability disclosure | GitHub security advisories on the public repo |

Security audit record: audits/security-2026-12-09.md.
