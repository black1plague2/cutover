# Project state: Codegeist 2026 — Cutover (9 Dec 2026)

**Status for Garv (quick read):** The whole app is written and tested offline (118 automated tests pass), reviewed and security-audited with every finding fixed. It has **not run on a real Atlassian site yet**, because deploying needs your Forge login (see QUESTIONS_FOR_GARV.md, items 2 and 3). That's the one blocker.

- Idea: Cutover (FABLE_AUDIT.md B). Category Specialized Industries; bonus Best Agents (primary) + MCP.
- Branch `build/cutover` (16 commits), no git remote yet (nothing pushed).
- Deadline 23 Dec 01:30 IST. Target: first deploy + install on a clean site by 14 Dec.

## Phase status
| Phase | Status | Audit |
|---|---|---|
| 1 Intake | done, GO | BRIEF.md |
| 2 Ideation | done, 7 ideas, top 2 | IDEAS.md |
| 3 Fable audit | done: AmendRadar 17 vs RehabFlow 15, reinvented as Cutover | FABLE_AUDIT.md |
| 4 Poster deck | deferred (not required by rules; do after first deploy so screenshots are real) | |
| 5 Build | code complete offline; deploy blocked on login | code review 6 findings fixed; security audit 1 high + 1 medium fixed (audits/) ; UI self-audit audits/ui-iter-1.md (3 medium open, UI Kit limits) |
| 6 Video | script drafted (docs/VIDEO_SCRIPT.md) | |
| 7 Tracker | TRACKER.md + Notion updated | |

## L2 acceptance checklist
- [x] Core: parse, diff, classify, plan, readiness, gate (unit tested)
- [x] Sample study + publish amendment flow (integration tested with fakes)
- [x] Page trigger creates draft; newer version parked during an approved cutover
- [x] Plan review, class override, approve, queued idempotent issue creation
- [x] Board, soft gate on visit issues, issue panel with blocking tasks, byline
- [x] Rovo agent + 5 read-only actions; rovo:mcp; docs/skill.md
- [x] Security: create-issue permission for changes, byline access check, no egress
- [x] README (layman + Mermaid), judge setup guide, video script
- [ ] `aforge lint` / `aforge eligibility` (needs login)
- [ ] Deploy + `forge install --demo-site`; live check of every screen with screenshots
- [ ] impeccable audit on the live render; fix Toggle/xcss details flagged by the UI lane
- [ ] Install link tested on a second account / clean site
- [ ] Verify Tufts CSDD figures against the PDF before the video
- [ ] Record video < 5 min, poster deck (phase 4), Devpost form (needs Garv's yes to submit)
