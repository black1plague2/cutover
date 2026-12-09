# Cutover UI surfaces: evidence for the audit (9 Dec 2026)

Live site: one-atlas-vacv.atlassian.net, project TRIAL. Chrome only paints right after a page loads (the window is not in front), so screens that need a click were captured as page text instead of screenshots.

| Surface | Code | Evidence |
|---|---|---|
| Setup (no study) | app/src/frontend/components/SetupView.jsx | 01-setup-halfres.jpg |
| Study loaded, waiting for a new version | TrackingView.jsx, StudyHeader.jsx | 02-waiting-for-version.jpg |
| Draft: Changes tab | DraftView.jsx, ChangesTab.jsx, ChangeText.jsx | 03-changes-tab.jpg (top of list) |
| Draft: Plan tab | PlanTab.jsx | text below |
| Draft: Playbook tab | PlaybookTab.jsx | text below |
| Approved: readiness board | ApprovedView.jsx, ReadinessMatrix.jsx, OpenTasks.jsx, GateLozenge.jsx, Notices.jsx | 04-board.jpg |
| Issue panel (visit gate) | app/src/frontend/issuePanel.jsx | code only (Jira's first-visit survey blocks issue pages until Garv answers it) |
| Confluence byline badge | app/src/frontend/byline.jsx | code only; live text: "v2.0 · 1 of 4 sites cleared" plus an "Open Cutover board" link |
| Rovo agent replies | app/resources/agent/prompt.txt, app/src/rovo/actions.js | live reply (below) |
| Dialogs | Dialog.jsx | approve dialog text below |

## Plan tab (page text, abridged)
"Switch off any task you do not want created. Excluded tasks are dropped when you approve."
Per site group "S01 Boston", columns: Include | Task | Gate | Due | Role. Each row: a checkbox, a task title like "Submit protocol v2.0 amendment to the ethics committee at S01 (Boston)", an "Edit" button, a gate name ("Ethics"), a date picker (12/23/2026), and a role ("Regulatory lead"). 8 rows per site, 4 sites, 32 rows. Footer: "6 changes · 32 tasks across 4 sites", primary button "Approve plan & create tasks".

## Playbook tab (page text, abridged)
"The playbook maps each change class to task templates. Use {site} and {version} in a summary. Changes rebuild the draft plan."
Columns: Task template | Gate | Applies to | Role | Due after approval, with Edit and Remove per row. 9 templates.

## Changes tab (page text, abridged)
"Each class decides which tasks a change creates. Change a class to rebuild the plan; manual task edits are kept."
Columns: Section | Location | Before and after | Class. Each class is a select, with "Rule: title-eligibility" beneath it.

## Approve dialog
Title "Approve plan and create tasks?" Body "Jira issues for 32 tasks will be created in this project (TRIAL). Excluded tasks are dropped and the ..." Buttons Cancel, "Create 32 tasks".

## Board while creating (page text)
"Creating tasks" / "10 of 32 tasks created in Jira." Open tasks table shows "Creating" in the Issue column until keys exist. Pagination 1 2 3 4, then "Show what changed (6)".

## Rovo reply (live, 9 Dec)
"1 of 4 sites is cleared for v2.0: S01, and there are 3 visits at risk across the blocked sites." Heading "Site Readiness for v2.0", list per site with emoji status, heading "Visits at Risk" with Jira links, then "Would you like me to list the specific open tasks blocking these sites?"
