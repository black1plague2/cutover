---
name: cutover-protocol-amendments
description: Check which clinical-trial sites are cleared to run a new protocol version after an amendment, what changed, and what still blocks each site. Uses the Cutover Forge app's tools on an Atlassian site.
---

# Cutover: protocol amendment cutover

Use this skill when someone in clinical operations asks about a protocol amendment, site readiness for a new protocol version, or what blocks a site from switching versions.

## Tools (from the Cutover MCP server)
Endpoint: `https://mcp.atlassian.com/forge/<cutover-app-id>` (OAuth 2.1; a site admin must turn on external MCP exposure for the Cutover app first).

| Tool | Use it for | Writes anything? |
|---|---|---|
| `list-protocol-changes` | What changed between the last two protocol versions, by section, with class (eligibility, visit-schedule, procedure, safety-reporting, consent, administrative) | No |
| `explain-change` | Full before/after text of one change, the rule that classified it, and the tasks it triggers | No |
| `get-site-readiness` | Each site's running version, cleared yes/no, the four gates (ethics, consent, training, systems), days in a mixed-version state | No |
| `list-open-gates` | Open Jira tasks still blocking sites, with gate, owner role, due date and issue key | No |
| `propose-plan` | Preview of the cutover task plan; a person approves it in Jira before any task exists | No |
| `list-affected-visits` | Booked visit issues at sites not yet cleared for the new version, with the gates that block each | No |

Every MCP tool is read only. The one action that writes, `chase-task` (a reminder comment on an overdue task), is available only inside Rovo, which asks the person to confirm before it runs.

All tools take an optional `projectKey` (the Jira project holding the study). Leave it empty to use the most recent study.

## How to answer
1. Start with the direct answer: "2 of 4 sites are cleared for v2.0 (S01, S03)."
2. For a blocked site, call `list-open-gates` with its `siteId` and list the open tasks with issue keys and due dates.
3. When asked what changed, call `list-protocol-changes`, then `explain-change` for the ones the user cares about. Quote protocol text exactly.
4. Never create or approve tasks: tell the user to approve the plan on the Cutover page in their Jira project.

## Boundaries
- Site-level operations only. Cutover stores no participant data; refuse questions about individual participants.
- Decision support, not regulatory validation. The protocol of record stays in the eTMF.
- No medical judgement about whether a change is clinically safe.
