# Cutover

Cutover tells a clinical trial team which of its sites are cleared to run a new protocol version, and what still stands in the way at the others.

## The problem

When a trial protocol changes, every site has to switch to the new version, but they don't switch on the same day. For weeks or months some sites follow the old rules while others follow the new ones, and that is where mistakes in a trial come from. Today teams track this switch in spreadsheets and PDF checklists.

## How it works

```mermaid
flowchart LR
  A[Team edits the protocol page in Confluence] --> B[Cutover spots every changed clause and table cell]
  B --> C[Proposes tasks per site from a playbook]
  C --> D[A person approves, tasks appear in Jira]
  D --> E[Board shows which sites are cleared]
  E --> F[Visit at an uncleared site gets flagged]
```

Every site has four gates to pass before it may run the new version: ethics approval, consent, staff training and systems. A site is cleared when all of its gates are done.

```mermaid
flowchart LR
  Q[Someone asks Rovo: which sites can run v2.0?] --> R[Cutover Analyst agent]
  R --> S[Reads the same records as the board]
  S --> T[Answer with sites, open gates and Jira links]
```

## Why it is different

* It reads the protocol like a checklist, clause by clause and cell by cell, so a small edit deep in a long page still shows up.
* It explains itself: every change shows the rule that sorted it, and a person can override it.
* Nothing happens without a person: Cutover proposes the plan, someone approves it.
* The gate follows the work: a visit booked at a site that isn't cleared gets flagged on the issue itself.
* Chat and board give the same answer, because the Rovo agent and the MCP tools read the same stored records.
* Everything stays inside Atlassian. No outside servers, no outside AI, and no participant data at all.

## Who it is for

Study managers and clinical operations leads at research organisations, site networks and hospital trial units that already plan their work in Jira. The official protocol stays in the team's document system; Cutover works from the team's working copy in Confluence.

## Try it

1. Install Cutover on your Atlassian site with the installation link and connect Confluence.
2. Open a Jira project and click **Cutover** in the sidebar.
3. Click **Load sample study** (a fictional trial with four sites), then **Publish sample amendment v2.0**.
4. Review the changes and the plan, then click **Approve plan & create tasks**.
5. Close a site's tasks and watch it turn **Cleared**. Ask the **Cutover Analyst** in Rovo chat which sites can run the new version.

Full steps for judges: [docs/JUDGE_SETUP.md](docs/JUDGE_SETUP.md).

## What is inside

* **Jira project page:** the Cutover board with changes, plan, playbook and the site by gate view.
* **Jira issue panel:** shows a task's protocol change, or warns on a visit at an uncleared site.
* **Confluence byline:** protocol version and amendment status on the page.
* **Rovo agent and seven actions:** what changed, site readiness, open gates, explain a change, preview a plan, visits at risk, and a reminder on an overdue task that posts only after you confirm.
* **Rovo MCP server:** the six read only tools for a team's own AI agents ([skill file](docs/skill.md)).
* **Triggers and a queue:** react to page edits and task updates, and create Jira tasks safely in batches.

## More detail

* [Architecture and data model](docs/ARCHITECTURE.md)
* [Resolver reference](docs/RESOLVERS.md)
* [Privacy policy](docs/PRIVACY.md)

Cutover is decision support for operations teams. It does not give medical advice and makes no claim of regulatory validation.
