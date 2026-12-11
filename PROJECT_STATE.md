# Project state: Codegeist 2026 — Cutover (9 Dec 2026)

**Status for Garv (quick read, 11 Dec):** Submission text is ready to paste (SUBMISSION.md), the listing has six real screenshots (docs/listing/), and the Tufts figures are checked (docs/FACTS.md). Production is deployed with the current build (2.0.0); the install link test still needs sharing turned on in the developer console and a second site from you. Video re-rendered with the real issue panel as shot 06 and the pointers and scrollbars removed (2:03.6, -14.1 LUFS; preview in video/renders/cutover-preview.mp4). Render 4 cleared the last pointer; no open video findings. Deck prompts are ready; the template preview runs after Codex resets at 10:10 PM. Issue panel checked live and shot 06 captured; MCP exposure is on for Cutover (read only check). The full video is rendered and mastered to -14 LUFS (video/renders/cutover.mp4, kept out of git). Real app footage is in it and a Rovo bug (it said no study was set up) is fixed and deployed. Earlier status: Cutover is deployed and running on the development site (133 tests pass). The UI audit round is built and deployed. Still waiting on you: the Jira first visit survey (blocks the issue panel check), turning on external MCP, and the video voice, music and font answers in QUESTIONS_FOR_GARV.md.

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

## Iteration 4 criteria (UI round, 10 Dec)
Goal: every Cutover screen follows Garv's UI rules and the audit's high fixes, without breaking the installed app.
- [x] All 8 high fixes from audits/ui/UI_AUDIT.md built (F01 to F08)
- [x] Medium fixes built or written down with a reason (F09 to F20)
- [x] Visible text: no hyphens (except the literal Jira label), no "demo" or "MVP", sentence case, plain words
- [x] Every input has a real label; dialogs show their own errors; nothing depends on colour alone
- [x] Only components and props the installed UI Kit supports
- [x] 133+ tests pass, every screen compiles, `aforge lint` clean, deployed to development
- [~] Live check (board done; draft and setup screens need RAM for screenshots) of the board, draft and setup screens after deploy (BRIEF: working app on a dev site)
- [x] Opus audit in audits/iter-4.md has 0 high and 0 medium open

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

- 11 Dec 2026: Cutover submitted to Codegeist 2026 (https://devpost.com/software/cutover-wag4vp), video https://youtu.be/JSvUSONq9FM public. Edits allowed until 22 Dec 12:00 PT. See RESULT.md.

- 11 Dec 2026: Deck dropped by Garv after submitting (Codegeist rules do not require a deck). The 10 gallery slides on the submitted entry stay as they are.
