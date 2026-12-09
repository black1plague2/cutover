# Cutover architecture (v1, 8 Dec 2026)

Source of truth for the build lanes. Product spec: FABLE_AUDIT.md section B. Keep it Runs-on-Atlassian: no `remotes`, no external fetch, no `llm` module.

## Stack
- Forge app, runtime `nodejs24.x`, ES modules.
- UI: **UI Kit** (`@forge/react`) everywhere, so it looks native and stays Runs-on-Atlassian. Matrix = `DynamicTable` with `Lozenge` cells.
- Storage: Forge KVS (`@forge/kvs`) with custom entities (no SQL migrations to manage).
- Async: `@forge/events` queue + `consumer` for issue creation (batch of 5 per event, idempotent by plan item id).
- Tests: Vitest on pure modules in `app/src/core/` (no Forge imports there).

## Folder layout
```
app/
  manifest.yml
  package.json
  src/
    core/            pure logic, 100% unit tested
      adf.js         ADF -> {sections:[{number,title,text}], tables:[{title, rows}]}
      diff.js        diffProtocol(oldAdf, newAdf) -> Change[]
      classify.js    classifyChange(change) -> {class, rule}
      playbook.js    DEFAULT_PLAYBOOK, buildPlan(changes, sites, playbook, today) -> PlanItem[]
      readiness.js   computeReadiness(sites, planItems, versions, today) -> SiteReadiness[]
      gate.js        evaluateVisit(issueSummary/labels, readiness) -> {blocked, message, openGates}
      sample.js      sample study: protocol v1/v2 ADF, 4 sites, visit issues
    resolvers/       UI Kit resolver functions (thin, call core + storage + api)
    services/        storage.js (KVS), jira.js, confluence.js (requestJira/requestConfluence asApp)
    triggers/        page updated, issue created/updated
    consumers/       createIssues queue consumer
    rovo/            action handlers (thin, read from storage)
    frontend/        UI Kit entry points: board, plan review, playbook, byline, issue panel
  test/              vitest specs for core
docs/skill.md        MCP skill for third-party agents
```

## Domain model (KVS entities)
- **Study** `{id, name, projectKey, protocolPageId, sites: Site[], activeVersion, createdAt}`
- **Site** `{id:'S01', name, country}`
- **Amendment** `{id, studyId, fromVersion, toVersion, fromPageVersion, toPageVersion, changes: Change[], status:'draft'|'approved', approvedAt, approvedBy}`
- **Change** `{id, kind:'text'|'soa-cell'|'section-added'|'section-removed', section:'5.1', sectionTitle, location (e.g. 'Visit 3 / ECG'), before, after, class, classSource:'rule'|'user'|'rovo', rule}`
- **Change classes (6):** `eligibility`, `visit-schedule`, `procedure`, `safety-reporting`, `consent`, `administrative`.
- **Gates (4):** `ethics` (IRB/EC approval), `consent` (ICF revised and re-consent done), `training` (site staff trained), `systems` (EDC / visit calendar / lab & pharmacy manuals updated).
- **Playbook** `{templates:[{id, class|'*', gate, summary (with {site},{version} tokens), role, dueOffsetDays}]}`; every non-administrative amendment always adds one `ethics` task per site.
- **PlanItem** `{id (deterministic: amendmentId+siteId+templateId), amendmentId, siteId, gate, templateId, summary, description (cites change before/after), role, dueDate, issueKey|null, done:boolean}`
- **SiteReadiness** `{siteId, runningVersion, targetVersion, cleared:boolean, gates:{ethics,consent,training,systems: 'n/a'|'open'|'done'}, openCount, mixedVersionDays}`

## Key flows
1. Register protocol page (byline "Track with Cutover" or sample button). Store page id + current version number.
2. Page updated trigger -> fetch previous and new versions (`/wiki/api/v2/pages/{id}?version=n&body-format=atlas_doc_format`) -> `diffProtocol` -> `classifyChange` -> store draft Amendment.
3. Plan review page: lists changes (class editable) and proposed PlanItems per site (editable summary/due) -> Approve -> enqueue issue creation.
4. Consumer creates Jira issues (label `cutover`, `cutover-gate-<gate>`, `site-<id>`, description with clause before/after), stores issueKey.
5. Issue updated trigger: when a cutover task issue moves to Done category, mark PlanItem done, recompute readiness. Visit issues (label `visit` + `site-<id>`) get flagged if site not cleared (issue property + comment once), unflagged when cleared.
6. Board: matrix sites x gates, cleared badge, mixed-version day counter, amendment change list.
7. Rovo agent "Cutover Analyst" actions (read from storage): `list-protocol-changes`, `get-site-readiness`, `list-open-gates`, `explain-change`, `propose-plan` (preview only, no writes), `list-affected-visits`, and `chase-task` (actionVerb UPDATE: one reminder comment posted as the user after Rovo's confirmation; only open Cutover tasks of the study, only for users with Create issues). The six read actions are also exposed via `rovo:mcp`; `chase-task` is not.
8. Works fully with Rovo absent.

## Honest-wording rules
Decision support only; a person approves the plan. No validation, Part 11 or "replaces CTMS" claims. No participant-level data (re-consent tasks are per site with a count).
