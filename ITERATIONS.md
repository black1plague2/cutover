# Improvement loop (Codegeist 2026, Cutover)

Loop: audit, rank (score gain ÷ effort), build test-first, verify live, ship, learn. Runs until 20 Dec, then freeze and polish.
Never submit on Devpost or the Marketplace without Garv's yes.

## Iteration 1 (9 Dec)

**Audits:** live test on the dev site (Opus), Fable judging re-audit (scores below), inline code review of the poll and change text, doc and listing consistency check. RAM: 0.55 GB free, fleet guard allowed 1 agent.

**Fable scores now (out of 5):** Tech 3.5, Design 3, Impact 3.5, Innovation 4, Presentation 2 (no video yet), Best Agents 2.5, MCP 2.5, Marketplace 1.

**Ranked backlog** (gain ÷ effort; ✅ done this iteration)

| # | Item | Gain | Effort | Status |
|---|---|---|---|---|
| 1 | Resolver crash on Forge and swallowed Allow access prompt | blocker | S | ✅ (9939231) |
| 2 | Board poll piles up requests while issues are created (chained timeout) | Design +0.5 | S | ✅ |
| 3 | Schedule cell change reads "Added: X"; now "ECG is now done at Visit 3." | Design +0.25 | S | ✅ |
| 4 | Overclaims and stale facts: README wording, runtime in ARCHITECTURE, listing scopes, override wording, residency, internal files linked from README | judge trust | S | ✅ |
| 5 | Live sweep: visit issue flag, clearing a site, Confluence badge, Rovo chat, MCP call, a manual page edit | Tech +0.5, Presentation +1 | S to M | mostly ✅ iter 3 (clearing, visit flags, Rovo read + confirmed write, byline, manual page edit); issue panel UI and MCP need Garv |
| 6 | Agent that acts: `list-affected-visits` plus one confirmed write (chase comment on an overdue task) | Best Agents +1 | M | ✅ iter 2 |
| 7 | Richer sample state: backdated amendment, one gate pre cleared per site | Design, Impact +0.25 | S | dropped: backdating would misstate days on mixed versions; judges can close tasks to see a site clear |
| 8 | Marketplace: production deploy, screenshots, listing submitted by Garv by 12 Dec | Marketplace 1 to 4 | M | open (needs Garv) |
| 9 | MCP proof: one external client call on video | MCP +1 | S to M | open |
| 10 | Rename the Jira test project to match CARDIA-2; video fixes (visit flag before 1:30, verify or cut Tufts figure) | Presentation +0.5 | S | project renamed ✅ iter 3; video fixes open |
| 11 | Clearer setup flow: space picker above the button, explain the `visit` and `site-sNN` labels on the board, read only status poll | Design | S | ✅ iter 2 (page link accepted too); read only poll still open |
| 12 | Rename `dailyDigest` (it only recomputes readiness, sends nothing) | honesty | S | ✅ iter 2 (`dailySync`) |
| 13 | Cite a source for the problem in the README | Impact | S | open (Tufts PDF check) |

**Lessons:** see LEARNINGS section below.

**Status iter 1 (9 Dec):** shipped d3451ef; 123 tests; live sweep blocked by RAM.

## Iteration 2 (9 Dec)

Fleet guard: 1.3 GB free, 1 agent, so built inline. Items from the iteration 1 backlog (6, 11, 12; 7 dropped).
- Rovo: `list-affected-visits` (read, as the user) and `chase-task` (UPDATE: one reminder comment as the user after Rovo's confirmation; only open Cutover tasks; Create issues required; not on MCP). Agent prompt, skill file, README, architecture, judge guide and listing updated.
- Setup screen: space picker above its button; own page accepts a pasted page link.
- Board explains the `visit` and `site-sNN` labels.
- `dailyDigest` renamed `dailySync` (it sends nothing).
- Tests: 132 (9 new). Lint clean.

**Status iter 2 (9 Dec):** built and deployed to development; live checks of the new actions wait for RAM (retry next round).

**Next round candidates:** live sweep (5), MCP proof (9), project rename and video fixes (10), read only status poll (11), Marketplace prep (8), problem source (13).

## Iteration 3 (9 Dec)

Live sweep (2.7 GB free). Verified on one-atlas-vacv:
- Closing S01's 8 tasks cleared S01 through the Jira trigger alone (no refresh): board showed 1 of 4 cleared, S01 on v2.0.
- The visit at S01 got the flag comment while blocked and the cleared comment after; gate property set.
- Rovo: Cutover Analyst answered which sites are cleared and listed the 3 visits at risk with Jira links (list-affected-visits).
- Rovo: chase-task showed Rovo's confirmation step, then posted the reminder on TRIAL-19 in the user's name with site, gate, due date and the note.

Bugs found and fixed (test first):
- Visits booked before approval were never flagged (gates were reconciled only when a site's tasks changed). Approval now reconciles every site; a second approve click does not flag twice.
- Task names read "at S01 (Boston (fictional site))". Sample site names are now plain; the study keeps its fictional label.
- Screenshots time out when the Chrome window is minimized; the board itself does not freeze (CPU idle, page text reads fine). Use get_page_text when screenshots fail.

- Confluence byline on the protocol page: "v2.0 · 1 of 4 sites cleared" with an Open Cutover board link.
- Manual page edit (an inclusion criterion reworded through the Confluence API): the page trigger parked it; the board showed "A newer protocol version (page version 3) was published" with Analyse now, and the approved cutover stayed intact.

Still to verify live: issue panel UI (blocked by Jira's first-visit survey, Garv's to answer) and an MCP client call (needs the site admin toggle for external MCP exposure, Garv's call).

**Status iter 3 (9 Dec):** shipped ac36954 and deployed; 133 tests. Jira test project renamed "CARDIA-2 Trial Operations (fictional)" (key TRIAL). The stored sample still has the old site names; reset and reload the sample before recording the video.

## Iteration 4, UI audit (9 Dec)
- Fable audit with impeccable, ui-ux-pro-max and frontend-design: audits/ui/UI_AUDIT.md. Before: 5.8 of 10, 8 high, 12 medium, 9 low findings, no direction change.
- Built in one batch (commit 293e304): all 8 high (board status as plain text plus one green Cleared, approve bar above the tabs, one labelled checkbox per plan task with the date moved into Edit task, rule sentences shown instead of ids, waiting buttons side by side, dialog errors shown inside the dialog, real field labels, Rovo replies without emoji) and most medium and low (confirm before Remove, days field check, creating progress bar, all cleared state, sentence case byline, plainer errors, shorter copy everywhere).
- Left to check live: showFlag after saves (F19, not built), byline link target (F27), screen reader names (F28).
- 133 tests pass, every screen compiles, Forge lint clean. Deployed to development after one retry (the first try lost the network).

## Learnings
- Never run `aforge` from sandboxed shells: the CLI deletes its credentials file when `icacls` fails. Use the user's terminal tab.
- `@forge/resolver` is CommonJS. With `"type": "module"` the Forge bundler hands back the exports object as the default import, so `new Resolver()` crashes only on Forge. Tests with vitest never see it; only a live deploy does.
- Any catch-all error wrapper must rethrow `NEEDS_AUTHENTICATION_ERR`, or the per-user Allow access prompt can never appear.
- Chrome on this laptop stalls on Jira pages when free RAM drops under ~1 GB; check RAM before a live sweep.
- (10 Dec) A dialog that reads a shared board error must show it only after its own confirm, or old errors appear the moment it opens.
- (10 Dec) Under low RAM, read the live board with `document.body.innerText` after a 25 s wait; screenshots and find time out. Deploys can take 15 minutes and the lint step can time out; rerun with `--no-verify` and lint on its own.
