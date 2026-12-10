# Resolver contract (UI lane)

All resolvers live in one `Resolver` (`app/src/resolvers/index.js`, function key `resolver`). Call them from UI Kit with `invoke(name, payload)` from `@forge/bridge`.

## Rules that apply to every resolver
- Returns plain JSON. Any failure returns `{ error: { message } }` (friendly text, no stack). Check `result.error` first.
- Project-scoped resolvers take the project from the Forge context (`jira:projectPage` -> `context.extension.project.key`), never from the payload. The caller must be able to see the project: the resolver asks Jira as the user (`GET /project/{key}` with `asUser`) and answers `You do not have access to this Jira project.` otherwise.
- Who acts as whom: reads that show the user something and writes that should be attributed to them use `asUser` (list spaces, create/update the sample page, create sample visit issues, read protocol page versions when the user clicks Analyse, read an issue for the panel). App-owned work uses `asApp` (queue consumer creating tasks, triggers, JQL sync of task status, posting gate comments, issue properties). Consequence: the Forge app user needs create-issue/comment access in the Jira project (company-managed projects grant this through the standard `atlassian-addons-project-access` role) and view access to the Confluence space for triggers.
- Dates are `YYYY-MM-DD`; timestamps are ISO strings. Versions are labels: `'1.0'`, `'2.0'` for the sample, otherwise the number found in the page title or first text ("Version 3.1") or `'v<pageVersion>'`. Show them with `formatVersion` style (`v2.0`).

## Shared shapes
```
Board = {
  state: 'empty' | 'tracking' | 'draft' | 'approved',
  study: Study | null,
  amendment: Amendment | null,     // changes are decorated, see Change
  planItems: PlanItem[],           // draft: includes items with excluded:true; approved: only real tasks
  planPreview: PlanItem[],         // same list as planItems while state==='draft', else []
  readiness: SiteReadiness[],      // draft = preview as if approved, mixedVersionDays 0
  summary: { clearedCount, total, sitesBlocked:[{siteId,openGates,openCount}] } | null,
  playbook: { templates: Template[] },   // stored or DEFAULT_PLAYBOOK
  classes: string[],               // the 6 change classes
  gates: ['ethics','consent','training','systems']
}
Study = { id, name, projectKey, protocolPageId, pageTitle, pageUrl, spaceId, sites:[{id,name,country}], sample:boolean,
          activeVersion, fromVersion, toVersion, currentPageVersion, createdAt }
Amendment = { id, studyId, fromVersion, toVersion, fromPageVersion, toPageVersion, status:'draft'|'approved',
              createdAt, approvedAt?, approvedBy?, changes: Change[] }
Change = { id, kind, section, sectionTitle, location, before, after, class, classSource:'rule'|'user', rule,
           ruleDescription, gates: string[] /* gates its tasks touch */, taskCount }
PlanItem = { id, amendmentId, siteId, gate, templateId, summary, description, role, dueDate, issueKey|null,
             done:boolean, changeIds:string[], excluded?:true }
SiteReadiness = { siteId, siteName, runningVersion, targetVersion, cleared, gates:{ethics,consent,training,systems:'n/a'|'open'|'done'},
                  openGates:string[], openCount, mixedVersionDays }
```
`state` drives the screen: `empty` -> setup card (sample or link page); `tracking` -> study exists, no amendment yet (offer "Publish sample v2.0" for sample studies and "Check for a new version" for any study); `draft` -> plan review; `approved` -> matrix board.

## Resolvers
| Name | Payload | Returns |
|---|---|---|
| `getBoard` | none | `Board` |
| `listSpaces` | none | `{ spaces: [{id,key,name,type}] }` (up to 25, as the user) |
| `loadSampleStudy` | `{ spaceId }` (string of digits) | `Board`. Creates the page "CARDIA-2 Protocol (fictional sample)" (v1.0), the study with 4 sites, and 5 sample issues (labels `visit`, `site-sNN`, `cutover-sample`). Idempotent. |
| `publishSampleAmendment` | none | `Board` (state `draft`). Writes protocol v2.0 to the page (the real trigger also fires, harmlessly) and analyses right away. Does nothing if an amendment exists. |
| `trackPage` | `{ pageId, sites? }` (`sites:[{id,name,country}]`, max 12; default S01..S04) | `Board` (state `tracking`) |
| `saveSites` | `{ sites }` | `Board`. Not allowed once approved. Rebuilds the draft plan. |
| `analyseLatest` | none | `Board` plus `analysis: 'created'|'unchanged'|'no-changes'|'already-approved'`. Errors if the page has one version only. |
| `setChangeClass` | `{ changeId, class }` | `Board`. Draft only. Marks `classSource:'user'`, rebuilds the plan, keeps manual task edits. |
| `updatePlanItem` | `{ id, summary?, dueDate?, excluded? }` | `Board`. Draft only. Summary 1-250 chars, dueDate `YYYY-MM-DD`. |
| `savePlaybook` | `{ templates:[{id, class:'*'|class|class[], gate, summary, role, dueOffsetDays, adminOnly?}] }` | `Board`. Validated (1-30 templates, unique ids, gate/class from the lists, offset 0-365, tokens `{site}` `{version}`). Rebuilds a draft; approved plans keep their tasks. |
| `resetStudy` | none | `Board` (state `empty`). Deletes stored data and visit flags for this project; Jira issues and the page stay. |
| `approvePlan` | none | `Board` plus `queued: number`. Removes excluded items, sets status approved with `approvedAt`/`approvedBy` (context accountId), queues issue creation in batches of 5. Calling again resumes creation for tasks that still have no `issueKey` (use as "Retry"). |
| `refreshStatus` | none | `Board`. Searches Jira `labels = cutover`, marks tasks done by status category, repairs missing keys, posts "now cleared" comments on visit issues. Poll this (or call on a button) while tasks are being created: `planItems[].issueKey` fills in as the queue runs. |
| `getIssueGate` | none (uses `context.extension.issue.key`) | `{applies:false}` or task: `{applies:true, kind:'task', item:{id,summary,gate,siteId,role,dueDate,done,issueKey}, amendment:{id,fromVersion,toVersion,status}, changes:[{id,section,sectionTitle,location,class,ruleDescription,before,after}], siteReadiness}` or visit: `{applies:true, kind:'visit', blocked, message, siteId, openGates, targetVersion, siteReadiness, amendmentApproved}` |
| `getPageStatus` | none (uses `context.extension.content.id`) | `{tracked:false}` or `{tracked:true, projectKey, projectUrl:'/browse/KEY', studyName, versionLabel, amendmentState:'none'|'draft'|'approved', changeCount, openGates, sitesCleared, sitesTotal}` |

`projectUrl` points at the project's Jira page; the Cutover tab URL depends on the installed app id, so the UI should use `router.open` or a plain link.

## Background behaviour the UI can rely on
- Page trigger: a new version of a tracked page creates a draft (same result as `analyseLatest`). Draft edits survive a re-analysis of the same version. An approved amendment is never overwritten by the same page version.
- Issue creation is asynchronous. After `approvePlan`, refresh a few times; tasks carry labels `cutover`, `cutover-gate-<gate>`, `site-<id>`, `cutover-amend-<hash>`, `cutover-item-<hash>`.
- Visit issues (`visit` + `site-sNN` labels) get one comment and the issue property `cutover-gate` (`{blocked, siteId, openGates, message}`) while their site is not cleared, and one "now cleared" comment later. Gates only apply after approval.
- Rovo actions read the same stored records (draft or approved), so numbers match the board.

## Addendum (Opus, 9 Dec): newer version during an approved cutover
- If the protocol page gets a newer version while an approved cutover still has uncleared sites, it is **parked**: `board.study.pendingPageVersion` is set and the approved board stays as is.
- `analyseLatest({ force: true })` analyses the parked version now (from the approved amendment's version), making a new draft and setting `study.activeVersion` to the approved target version.
- Without `force`, `analyseLatest` returns `analysis: 'pending-behind-approved'` in that situation.
