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
| 5 | Live sweep: visit issue flag, clearing a site, Confluence badge, Rovo chat, MCP call, a manual page edit | Tech +0.5, Presentation +1 | S to M | open (blocked by RAM on 9 Dec) |
| 6 | Agent that acts: `list-affected-visits` plus one confirmed write (chase comment on an overdue task) | Best Agents +1 | M | open |
| 7 | Richer sample state: backdated amendment, one gate pre cleared per site | Design, Impact +0.25 | S | open |
| 8 | Marketplace: production deploy, screenshots, listing submitted by Garv by 12 Dec | Marketplace 1 to 4 | M | open (needs Garv) |
| 9 | MCP proof: one external client call on video | MCP +1 | S to M | open |
| 10 | Rename the Jira test project to match CARDIA-2; video fixes (visit flag before 1:30, verify or cut Tufts figure) | Presentation +0.5 | S | open |
| 11 | Clearer setup flow: space picker above the button, explain the `visit` and `site-sNN` labels on the board, read only status poll | Design | S | open |
| 12 | Rename `dailyDigest` (it only recomputes readiness, sends nothing) | honesty | S | open |
| 13 | Cite a source for the problem in the README | Impact | S | open (Tufts PDF check) |

**Lessons:** see LEARNINGS section below.

## Learnings
- Never run `aforge` from sandboxed shells: the CLI deletes its credentials file when `icacls` fails. Use the user's terminal tab.
- `@forge/resolver` is CommonJS. With `"type": "module"` the Forge bundler hands back the exports object as the default import, so `new Resolver()` crashes only on Forge. Tests with vitest never see it; only a live deploy does.
- Any catch-all error wrapper must rethrow `NEEDS_AUTHENTICATION_ERR`, or the per-user Allow access prompt can never appear.
- Chrome on this laptop stalls on Jira pages when free RAM drops under ~1 GB; check RAM before a live sweep.
