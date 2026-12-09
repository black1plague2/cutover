# Cutover UI audit (9 Dec 2026)

Read only audit. No app code was changed. Evidence: the four screenshots and SURFACES.md in `audits/ui/before/`, every file in `app/src/frontend/`, `app/resources/agent/prompt.txt` and `app/manifest.yml`.

Method: Impeccable critique and audit (Operate mode: scanability, consistency and native fit outrank expression), ui-ux-pro-max priority order (accessibility first), and the frontend-design writing rules. The Impeccable launcher is missing on this machine and the repo has no PRODUCT.md or DESIGN.md, so context was read straight from the code. Nothing was rendered for this audit (no browser, no build), so layout findings come from the four stills and the code.

Every prop named below was checked against the installed types (`@forge/react` 12.6.1, `@atlaskit/forge-react-types`). Where a prop or behaviour could not be confirmed it says "verify".

What already works and should stay: one headline sentence on the board ("0 of 4 sites cleared for v2.0"), changed words in bold rather than colour, a confirm dialog before every irreversible step, sentence case throughout, real study content, and tables with labels.

The one idea behind most fixes: **colour is earned**. Right now the board opens as 16 yellow and 4 red lozenges that all say the same thing, so nothing stands out. If open work is plain text and only "Done", "Cleared", overdue and a visit at risk get colour, the board starts quiet and turns green as sites clear. That is the crafted, non generic look available inside UI Kit.

## 1. Scores per surface

| Surface | Score | Why |
|---|---|---|
| Setup | 6 | Clear promise, but a centred hero sits on a left aligned form, and the fields have no real labels. |
| Waiting | 5.5 | The two buttons render about 500 px apart and look broken; "fictional" is said four times on one screen. |
| Changes tab | 6 | Bold word diff is good; a raw rule id ("Rule: title-eligibility"), dash placeholders and six full size selects pull focus from the change itself. |
| Plan tab | 5 | 96 controls for 32 tasks, 32 date pickers with no label, US date format, and the approve button sits below four tables. |
| Playbook tab | 5.5 | Remove deletes on one click with no confirm; dialog fields have no labels; days field has no validation message. |
| Board | 6.5 | Strong headline and gate order; the lozenge wall, a duplicate version column and "Days mixed" weaken it. |
| Creating state | 6 | Honest count and a retry; no progress bar, and the stalled copy is long. |
| Dialogs | 6 | Consistent shell and danger styling; errors land behind the open modal, and copy is wordy. |
| Issue panel | 6 | Visit warning is clear; the task view spends three lozenges on things that are not statuses. |
| Byline | 5.5 | Lower case lozenges and a middle dot clash with the board; link target needs a check. |
| Rovo replies | 5 | Right facts, generic chatbot shape: emoji status, title case headings, closing "Would you like me to". |

Impeccable heuristic check (0 to 4): status visibility 3, plain language 2, user control 3, consistency 2, error prevention 2, recognition 3, efficiency 2, minimal design 2, error recovery 2, help 2. Total 23 of 40. Cognitive load fails 3 of 8 (visual hierarchy on the board, minimal choices on the Plan tab, single focus on the draft screen): moderate.

Technical audit (0 to 4): accessibility 2 (unlabelled fields, tooltip only content, repeated "Edit" names), performance 3, theming 4 (tokens only, no hard coded colour), responsive 3 (wide tables, UI Kit handles the rest), integrity 3.

## 2. Overall score

**5.8 out of 10.** Solid and native, not yet crafted. The eight high fixes are small and would move it to about 8.

## 3. Ranked fix list

"Behaviour" marks anything beyond presentation. Only F12 adds a step; F03 moves a control; F08 changes agent wording. No fix touches a resolver, so the installed app keeps working.

| id | Priority | Surface | Problem | Exact fix | File |
|---|---|---|---|---|---|
| F01 | High | Board | 16 yellow "Open (n)" and 4 red "Running v1.0" lozenges, all identical, so nothing reads as important. Red on a normal working state. "Running version" and "Status" say the same thing. | `GateState`: open returns `<Text>{openCount ? `${openCount} open` : 'Open'}</Text>`; done stays `<Lozenge appearance="success">Done</Lozenge>`; n/a returns `<Text color="color.text.subtle">Not needed</Text>`. `SiteStatus`: cleared returns `<Lozenge appearance="success" isBold>Cleared</Lozenge>`, else `<Lozenge appearance="default">Not cleared</Lozenge>`. Headers: "Running version" to "Running", "Days mixed" to "Days waiting". Days cell for a cleared site: render nothing instead of "-". | components/GateLozenge.jsx, components/ReadinessMatrix.jsx |
| F02 | High | Draft (all tabs) | The approve bar is under the tabs. On the Plan tab that is below four tables, and UI Kit cannot make it sticky. | Move the `<Box xcss={footer}>` block above `<Tabs>` in the Stack. Text: `6 changes, 32 tasks, 4 sites` (commas, no middle dot). Button label "Approve plan". | components/DraftView.jsx |
| F03 | High | Plan tab | Toggle + text + Edit + DatePicker per row is 96 controls and 96 tab stops. DatePicker takes no label, so 32 fields are unnamed for screen readers, and shows 12/23/2026 while the board shows 23 Dec 2026. | Replace Toggle and the summary Text with one `<Checkbox isChecked={!item.excluded} label={item.summary} onChange={...} />` and drop the "Include" column (widths: task 56, gate 12, due 16, role 16). Due cell becomes `<Text>{formatDate(item.dueDate)}</Text>`. Move the DatePicker into the existing edit dialog under `<Label labelFor="task-due">Due date</Label>` with `id="task-due"`; save sends `{ summary, dueDate }` through the same `updatePlanItem`. Dialog title "Edit task", confirm "Save". **Behaviour (small): date is edited in the dialog, not inline. Same resolver.** Verify `event.target.checked` on Checkbox in the tunnel. | components/PlanTab.jsx |
| F04 | High | Changes tab | "Rule: title-eligibility" is an internal id with a hyphen; its plain explanation is hidden in a Tooltip on non focusable Text, so keyboard users never get it. "-" fills empty cells. "Class" is jargon. Full size selects outweigh the change text. | Under the Select show the rule sentence itself: `<Text size="small" color="color.text.subtle">{change.classSource === 'user' ? 'Set by you' : change.ruleDescription}</Text>` and delete the Tooltip. Merge Section and Location into one "Where" cell: section as `<Text>`, location beneath as small subtle Text only when present (no dash). Header "Class" to "Type", "Before and after" to "Change". Add `spacing="compact"` to the Select. Widths: where 22, change 48, type 30. | components/ChangesTab.jsx |
| F05 | High | Waiting | `ButtonGroup` renders the two buttons far apart (screenshot 02), which looks like a layout bug on the second screen anyone sees. | Replace `<ButtonGroup label=...>` with `<Inline space="space.100">`, the same pattern SetupView uses and which renders correctly in screenshot 01. | components/TrackingView.jsx |
| F06 | High | Dialogs | When approve, save or reset fails the dialog stays open and the error shows on the page behind the blanket, so the person sees nothing. | Add an `error` prop to `Dialog`; when set, render `<SectionMessage appearance="error"><Text>{error}</Text></SectionMessage>` as the first child of `ModalBody`. Pass `error` from `useBoard` through board.jsx to StudyHeader, DraftView, PlanTab, PlaybookTab and ApprovedView. | components/Dialog.jsx, board.jsx and the five callers |
| F07 | High | Setup, dialogs | Field names are bold `Text`, not labels, so Select and Textfield are unnamed for screen readers and clicking the name does not focus the field. | Use `<Label labelFor="sample-space">` (Select already has `inputId="sample-space"`). Add `id` to each Textfield (`page-link`, `task-summary`, `template-summary`, `template-role`, `template-days`) with a matching `<Label labelFor>`; `template-gate` already has an inputId. | components/SetupView.jsx, PlanTab.jsx, PlaybookTab.jsx |
| F08 | High | Rovo replies | Emoji circles, title case headings and a closing offer make replies read like any chatbot. The words also differ from the board. | Replace the Format block in the prompt with: "Lead with the direct answer in one sentence. Then one line per site, written as: S01 Boston: Cleared. or S02 Madrid: Not cleared, 2 consent and 1 training open. No emoji and no symbols for status. No headings unless the answer covers more than one topic; if used, sentence case. Use the board's words: Cleared, Not cleared, open, done. Quote protocol text exactly, before and after, and name the section. Link Jira issue keys. Do not end with a question or an offer, except to offer one reminder when overdue tasks are shown." In line 23 change "link their protocol page" to "track their protocol page". **Behaviour: reply wording only.** | resources/agent/prompt.txt |
| F09 | Medium | Header | "(fictional)" in the name, a "Sample data" lozenge and "Sample data is fictional." in one row, and the sentence sits off the baseline. A blue lozenge is used for a version, which is not a status. | Delete the `<Muted>Sample data is fictional.</Muted>` line. Lozenge text "Sample". Render the version as `<Text color="color.text.subtle" weight="medium">` instead of a Lozenge. | components/StudyHeader.jsx |
| F10 | Medium | Setup | Centred EmptyState above a left aligned form; every other screen is left aligned. Large dead gap above the hero. | Replace EmptyState with `<Heading size="medium">` plus `<Text>` (copy in the deck). Change the `card` xcss to `{ maxWidth: '640px' }` (drop `marginInline: 'auto'` and the block padding). | components/SetupView.jsx |
| F11 | Medium | Setup | The page link field uses a long placeholder URL with dots as its only hint, and gives no message when the paste is not a page link; the button just stays disabled. | Remove the placeholder. Keep the hint as `<HelperMessage>` under the field. When the field has text and `parsedPageId` is null, set `isInvalid` and show `<ErrorMessage>That is not a Confluence page link.</ErrorMessage>`. Verify HelperMessage and ErrorMessage render outside a Form; if not, use `Text size="small"` with `color.text.subtle` and `color.text.danger`. | components/SetupView.jsx |
| F12 | Medium | Playbook | "Remove" deletes a template on one click, next to "Edit", with no confirm and no undo. The actions column has an empty header. | Route Remove through `Dialog` with `confirmAppearance="danger"`: title "Remove this template?", body "Tasks from this template leave the draft plan.", confirm "Remove". Header content "Actions". **Behaviour: adds one confirm step.** | components/PlaybookTab.jsx |
| F13 | Medium | Playbook dialog | "Due after approval (days, 0 to 365)" packs the rule into the label; a bad value only disables Save. | Label "Days after approval". `<Textfield id="template-days" type="number" min={0} max={365} />`. Helper text "0 to 365". Show ErrorMessage "Enter a whole number from 0 to 365." when invalid and not empty. Confirm label "Save". | components/PlaybookTab.jsx |
| F14 | Medium | Creating state | Count only, no bar; the site ProgressBar at 0 right below reads like a stuck loader and has no accessible name. | Inside the creating SectionMessage add `<ProgressBar value={creating.created / creating.total} ariaLabel="Tasks created" />` under the text. On the site bar add `ariaLabel={`${cleared} of ${total} sites cleared`}`. Copy in the deck. | components/ApprovedView.jsx |
| F15 | Medium | Issue panel (task) | Three lozenges in a row (gate, site, open) plus muted due text; only one of them is a status, and the blue "Site S01" is arbitrary. | One line: `<Text weight="medium">{`${humanize(item.gate)} for site ${item.siteId}`}</Text>`, one `<Lozenge appearance={item.done ? 'success' : 'default'}>{item.done ? 'Done' : 'Open'}</Lozenge>`, then `<Muted>Due 23 Dec 2026</Muted>`. Second line copy in the deck. | issuePanel.jsx |
| F16 | Medium | Byline | "not tracked", "tracked", "amendment draft" are lower case while the board is sentence case; the label joins version and status with a middle dot. | Lozenge holds status only: "Not tracked", "Tracked", "Draft plan", "1 of 4 sites cleared". Put the version before it as `<Text>v2.0</Text>` inside the existing Inline. Draft appearance `default`; cleared count `inprogress`, all cleared `success` (as now). | byline.jsx |
| F17 | Medium | Errors | Title "Cutover could not complete that" is vague, and "Retry" does not retry the failed action; it reloads the board. | Title "That did not work". Action label "Reload board". GENERIC_ERROR: "Cutover could not reach Jira. Try again in a moment." | components/Notices.jsx, components/useBoard.js |
| F18 | Medium | Board | A 30 word setup note sits between the two tables on the main screen. | Shorten and mark the literal labels: `<Text color="color.text.subtle">Cutover checks any Jira issue labelled <Code>visit</Code> and <Code>site-s01</Code>.</Text>` and move it below the open tasks table. `site-s01` is a literal Jira label, the one allowed hyphen. | components/ApprovedView.jsx |
| F19 | Medium | Changes, Plan | Changing a type or ticking a task saves at once with no confirmation, and a failure appears at the top of the page, out of view. | After `run(...)` call `showFlag` from `@forge/bridge` (exported in the installed version): success `{ id, title: 'Plan updated', type: 'success', isAutoDismiss: true }`, failure `{ title: 'That did not save', type: 'error' }`. Verify in the tunnel that flags show from a native render page. | components/ChangesTab.jsx, PlanTab.jsx |
| F20 | Medium | Approve dialog | Title and body repeat each other, and the action is called "approve" on the button, "create" in the dialog. | Title "Approve this plan?". Body: `Cutover creates ${n} Jira issues in ${projectKey}. The plan cannot be edited after this.` Confirm "Create 32 tasks" (as now). | components/DraftView.jsx |
| F21 | Low | Open tasks, Plan | Gate shown as a grey lozenge though it is a category, not a status. | Render gate as `<Text>{humanize(item.gate)}</Text>` in both tables, matching F01. | components/OpenTasks.jsx, PlanTab.jsx |
| F22 | Low | Board | No finished state: at 4 of 4 the bar stays blue and the heading reads like a count. | When `cleared === total && total > 0`: heading `All ${total} sites cleared for ${target}` and `<ProgressBar appearance="success" ... />`. | components/ApprovedView.jsx |
| F23 | Low | Board | Site cell is two lines (name, then a bare country code), which doubles row height. | One line: `<Inline space="space.100" alignBlock="center"><Text weight="bold">S01 Boston</Text><Text size="small" color="color.text.subtle">US</Text></Inline>`. | components/ReadinessMatrix.jsx |
| F24 | Low | Open tasks | "Creating" stays in the Issue column after creation has stalled. | Pass `creating.stalled` to OpenTasks; show "Waiting" when stalled, "Creating" otherwise. | components/OpenTasks.jsx, ApprovedView.jsx |
| F25 | Low | Setup | No sign while spaces load; a failed load shows "No spaces available" as a placeholder and a dead end. | `<Select isLoading={loading} ...>`. On failure show `<Muted>Cutover could not list your Confluence spaces. Reload the page.</Muted>` under the field. | components/SetupView.jsx |
| F26 | Low | Issue panel | Large spinner in a small panel; two muted lines are wordy. | `LoadingState` takes a `size` prop; the panel passes `size="medium"`. Copy in the deck. | components/Notices.jsx, issuePanel.jsx |
| F27 | Low | Byline | "Open Cutover board" points at `/browse/{projectKey}`, which may open the Jira project rather than the Cutover page, from a Confluence page. | Verify on the live site. If it misses, return the project page URL from `getPageStatus`. **Behaviour (resolver) if changed; verify first.** | byline.jsx, src/resolvers/index.js |
| F28 | Low | Tables | Every row button is named "Edit" or "Remove", so a screen reader hears nine identical names. Select in the Changes table has only the column header as its name. | No accessible name prop was found on Button or Select in the installed types. After F03 the Plan rows are named by their checkbox. For the rest, test once with NVDA; do not add visible per row labels. | PlaybookTab.jsx, ChangesTab.jsx |
| F29 | Low | Manifest | Byline tooltip "Protocol version status and amendment analysis" is abstract. | `tooltip: Which sites are cleared for this protocol version` | manifest.yml |

## 4. Direction change

None. The structure (headline, site table, open tasks, three draft tabs) is right for Jira and should stay. F01 is a change of emphasis, not of direction.

## 5. Copy deck

| Where | Old | New |
|---|---|---|
| Setup heading | Know which sites can run the new protocol version | See which sites can run the new protocol version |
| Setup body | Cutover compares two versions of a protocol page in Confluence and turns each change into tasks for every site. The board then shows which sites are cleared to run the new version. | Cutover compares two versions of a protocol page, turns each change into tasks for every site, and shows which sites are cleared. |
| Setup field label | Confluence space for the sample protocol page | Confluence space for the sample study |
| Setup secondary button | Track my own protocol page | Track my own page |
| Setup own page label | Protocol page | Protocol page link |
| Setup own page hint | Paste the page link from Confluence, or its numeric ID. | Paste the page link from Confluence. |
| Setup own page placeholder | https://your-site.atlassian.net/wiki/spaces/.../pages/12345678/... | (none) |
| Setup own page error | (none) | That is not a Confluence page link. |
| Setup spaces failed | No spaces available | Cutover could not list your Confluence spaces. Reload the page. |
| Header lozenge | Sample data | Sample |
| Header sentence | Sample data is fictional. | (removed; stays once on Setup) |
| Waiting heading | Waiting for the next protocol version | Watching the protocol page |
| Waiting body | Cutover is watching the protocol page. When a new version is published it compares it with the running version and prepares a draft plan for review. | When a new version is published, Cutover lists what changed and drafts the tasks for each site. |
| Waiting primary button | Publish sample amendment v2.0 | Publish sample v2.0 |
| Waiting second button | Analyse latest version | Check for a new version |
| Waiting note | The sample amendment edits the fictional protocol page. | This edits the sample protocol page in Confluence. |
| Changes hint | Each class decides which tasks a change creates. Change a class to rebuild the plan; manual task edits are kept. | The type decides which tasks a change creates. Your task edits are kept. |
| Changes headers | Section, Location, Before and after, Class | Where, Change, Type |
| Changes rule line | Rule: title-eligibility | Section title mentions inclusion, exclusion or eligibility. |
| Changes arrow | → Visit 4 takes place... | Now: Visit 4 takes place... |
| Changes empty | No changes found between these protocol versions. | These two versions are the same. |
| Plan hint | Switch off any task you do not want created. Excluded tasks are dropped when you approve. | Untick any task you do not want. Only ticked tasks are created. |
| Plan empty | No tasks proposed. Check the playbook and the change classes. | No tasks yet. Check the playbook and the change types. |
| Plan dialog title | Edit task summary | Edit task |
| Plan dialog confirm | Save summary | Save |
| Playbook hint | The playbook maps each change class to task templates. Use {site} and {version} in a summary. Changes rebuild the draft plan. | Each template becomes a task for every site. Write {site} and {version} where they should appear. |
| Playbook header | Applies to | Used for |
| Playbook cell | All classes | Every change |
| Playbook header | Due after approval | Days after approval |
| Playbook actions header | (empty) | Actions |
| Playbook dialog label | Due after approval (days, 0 to 365) | Days after approval (helper: 0 to 365) |
| Playbook dialog confirm | Save template | Save |
| Playbook remove dialog | (none) | Remove this template? / Tasks from this template leave the draft plan. / Remove |
| Draft summary | 6 changes · 32 tasks across 4 sites | 6 changes, 32 tasks, 4 sites |
| Draft primary button | Approve plan & create tasks | Approve plan |
| Approve dialog title | Approve plan and create tasks? | Approve this plan? |
| Approve dialog body | Jira issues for 32 tasks will be created in this project (TRIAL). Excluded tasks are dropped and the plan is locked once approved. | Cutover creates 32 Jira issues in TRIAL. The plan cannot be edited after this. |
| Reset dialog body | This deletes the study, its amendments and plan from Cutover for this project, and clears the visit flags. Jira issues and the protocol page stay as they are. | Cutover forgets this study, its plan and its visit flags. Your Jira issues and the protocol page stay as they are. |
| Newer version notice | A newer protocol version (page version 7) was published. It will be analysed when every site is cleared. | A newer protocol version is out. Cutover checks it once every site is cleared. |
| Newer version action and confirm | Analyse now | Check it now |
| Newer version dialog title | Analyse the newer version now? | Check the newer version now? |
| Newer version dialog body | This starts a new draft amendment; the current cutover tasks in Jira stay as they are. | This starts a new draft plan. The Jira tasks you already have stay as they are. |
| Board gate cell | Open (2) | 2 open |
| Board gate cell | n/a | Not needed |
| Board status | Running v1.0 | Not cleared |
| Board status | Cleared for v2.0 | Cleared |
| Board headers | Running version, Days mixed | Running, Days waiting |
| Board button | Refresh status | Refresh |
| Board all cleared heading | 4 of 4 sites cleared for v2.0 | All 4 sites cleared for v2.0 |
| Board note | Visits are checked when their Jira issue has the label visit and a site label such as site-s01. A visit at a site that is not cleared shows a warning on the issue. | Cutover checks any Jira issue labelled visit and site-s01. |
| Board changes toggle | Show what changed (6) / Hide what changed (6) | Show the 6 changes / Hide the 6 changes |
| Open tasks empty | No open tasks. Every site gate is done. | No open tasks. Every site is cleared. |
| Open tasks due | 23 Dec 2026 (overdue) | 23 Dec 2026, overdue |
| Creating title | Creating tasks | Creating Jira tasks |
| Creating body | 10 of 32 tasks created in Jira. | 10 of 32 created. This page updates by itself. |
| Stalled title | Some tasks have not been created yet | Task creation paused |
| Stalled action | Retry creating tasks | Try again |
| Open tasks issue cell (stalled) | Creating | Waiting |
| Error title | Cutover could not complete that | That did not work |
| Error action | Retry | Reload board |
| Generic error | Something went wrong. Try again. | Cutover could not reach Jira. Try again in a moment. |
| Issue panel, visit blocked title | Site S02 is not cleared for protocol v2.0 | Site S02 is not cleared for v2.0 |
| Issue panel, visit cleared title | Site S01 is cleared for protocol v2.0 | Site S01 is cleared for v2.0 |
| Issue panel, visit cleared body | All gates for this site are done. | Every task for this site is done. |
| Issue panel, task line | [Ethics] [Site S01] [Open] Due 23 Dec 2026 | Ethics for site S01, [Open], Due 23 Dec 2026 |
| Issue panel, task context | Part of the cutover from v1.0 to v2.0. | Needed to move this site from v1.0 to v2.0. |
| Issue panel, no amendment | No approved amendment yet, so no site gates apply. | No approved plan yet. Nothing to check. |
| Issue panel, not ours | Not a Cutover task or visit. | Nothing to check on this issue. |
| Issue panel, loading | Checking site gate | Checking this site |
| Issue panel, failed | Cutover could not read this issue. Reload the page to try again. | Cutover could not read this issue. Reload the page. |
| Byline lozenge | v2.0 · 1 of 4 sites cleared | v2.0 (text) then lozenge: 1 of 4 sites cleared |
| Byline lozenge | amendment draft | Draft plan |
| Byline lozenge | tracked | Tracked |
| Byline lozenge | not tracked | Not tracked |
| Byline restricted | Tracked by Cutover in a Jira project you can't open. | Tracked in a Jira project you cannot open. |
| Byline link | Open Cutover board | Open the board |
| Byline tooltip (manifest) | Protocol version status and amendment analysis | Which sites are cleared for this protocol version |
| Rovo status marks | green circle / red circle | Cleared / Not cleared (words only) |
| Rovo headings | Site Readiness for v2.0, Visits at Risk | none for short answers; sentence case if needed |
| Rovo closing | Would you like me to list the specific open tasks blocking these sites? | (removed) |
| Rovo prompt line 23 | load the sample study or link their protocol page | load the sample study or track their protocol page |
