> DRAFT 2026-12-08 — review with Garv

# Handoff log
## <date> iteration <n>
- Done:
- State of build (working/broken, how to run):
- Tests (see TEST_LOG):
- Next steps (ordered, each 1 line):
- Open questions for Garv:
- Branches / worktrees / last commit:

## 2026-12-10 full video render
- Done: rendered the full video and mastered it to -14.1 LUFS, true peak -1.35 dBTP (video/renders/cutover.mp4, 109 MB, not in git).
- State of build: working, no app code changed.
- Tests: render checks in TEST_LOG.
- Next steps: paint the cursor out of footage/04-plan.jpg at the next render; Marketplace listing images; Fable checkpoint audit before submit.
- Open questions for Garv: Jira first visit survey (shot 06), external MCP toggle.
- Branch: build/cutover.

## 2026-12-10 video footage and Rovo fix
- Done: captured real app stills in Chrome for video shots 01 to 05 and 07, retuned the camera moves; fixed Rovo answering "No Cutover study is set up" when the model guessed a project key from the page name (falls back to the latest study, prompt says leave the key empty).
- State of build: working, Rovo fix deployed to development and checked live (lists 4 sites and 4 visits at risk). Sample study was reset and approved again, so 32 new tasks exist in TRIAL and the protocol page now has a suffix in its title.
- Tests: Rovo suites 14 pass, lint clean.
- Next steps: full video render and -14 LUFS master when about 4 GB RAM is free; Fable checkpoint audit before submit.
- Open questions for Garv: Jira first visit survey (blocks shot 06 and the issue panel check), external MCP toggle.
- Branch: build/cutover.

## 2026-12-10 iteration 4 (UI round)
- Done: UI audit fixes built, deployed and audited by Opus (audits/iter-4.md: 0 high, 0 medium).
- State of build: working, deployed to development; board verified live by page text.
- Tests: 133 pass, lint clean.
- Next steps: screenshots of draft and setup screens when RAM allows; refresh Marketplace listing images; video waits on Garv's voice, music and font answers.
- Open questions for Garv: Jira first visit survey, external MCP toggle, video questions in QUESTIONS_FOR_GARV.md.
- Branch: build/cutover.

## 2026-12-09 (Opus orchestrator, Garv AFK)
- Built Cutover offline on branch build/cutover: core (Sonnet lane 1), backend wiring (Sonnet lane 2), UI Kit (Sonnet lane 3), Opus fixes. 118 tests green.
- code-review (high): 6 findings, all fixed. Security audit: 1 high (browse-only users could trigger app writes) + 1 medium (byline info leak), fixed.
- Forge CLI 16.1.0 installed privately as `aforge` with its own Node 22; lane 2 set Forge CLI usage analytics to off (privacy default, needed for non-interactive runs).
- Next session: after Garv logs in: `cd app; aforge register` (fills app id), `aforge deploy`, `aforge install --demo-site`, then live verification with screenshots.
