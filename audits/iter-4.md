# Audit: iteration 4 (UI round)
Date: 10 Dec 2026 | Auditor: Opus (routine, impeccable lens on changed UI) | Trigger: routine after the UI_AUDIT.md batch (commits 293e304, 4899340)

## Acceptance criteria (copied from PROJECT_STATE.md)
- [x] All 8 high fixes built (F01 to F08): PASS (commit 293e304; live board shows "1 open", "Not cleared", "Running", "Days waiting")
- [x] Medium fixes built or written down: PASS. F09 to F18 and F20 built. F19 (save flags) built in 4899340. The study name keeps "(fictional)" on purpose (see L3).
- [x] Visible text rules: PASS. A scan of the frontend finds no hyphens outside the literal `site-s01` label, and the rule sentences in classify.js were reworded (e-mail, re-consent, one-character, +/-).
- [x] Labels, dialog errors, no colour-only state: PASS. Label/labelFor on every field; the dialog shows an error only after its own confirm; status words carry the meaning.
- [x] Only supported UI Kit props: PASS, checked against @atlaskit/forge-react-types (Select spacing/isLoading, DatePicker selectProps, ProgressBar ariaLabel/appearance, Text children, ErrorMessage).
- [x] Tests, compile, lint, deploy: PASS. 133 tests, 20 of 20 files compile, `aforge lint` clean, deployed to development (the second deploy carries 4899340 and the column fix).
- [~] Live check: board PASS (page text read 10 Dec). The draft and setup screens cannot be shown live without resetting the study, so they are checked by compile and code read only. Screenshots are blocked: Chrome freezes under low RAM.
- [x] 0 high and 0 medium open: PASS

## Checks run
Bugs / regressions / tests: 133 pass; review of every changed file found one bug (old errors would show in a dialog as soon as it opened) and one fragile line (checkbox value read after await), both fixed in 4899340 | UI: impeccable checklist on the changed screens, findings below | Logs match reality: PROJECT_STATE refreshed (it still said nothing was deployed)

## Findings
| ID | Severity | Area | Finding | Evidence | Fix task | Seen before? |
|---|---|---|---|---|---|---|
| M1 | medium (fixed) | Dialogs | A board error from an earlier action showed inside any dialog the moment it opened | Dialog.jsx read ErrorContext directly | Show it only after that dialog's confirm; clear the error when a new action starts | new |
| L1 | low | Plan tab | An unticked task's checkbox label is not dimmed (the other cells are) | Checkbox has no muted label prop | Leave; the empty box shows the state | new |
| L2 | low (fixed) | Plan tab | Actions column at 6% could wrap its header | PlanTab head | Width 8 | new |
| L3 | low | Header | Study name "CARDIA-2 (fictional)" next to the Sample tag repeats itself | sample.js name | Keep: the name also reaches Rovo replies and Jira, where the tag does not show | UI_AUDIT F09 |
| L4 | low | Byline, tables | F27 byline link target and F28 screen reader names still unverified | needs a live Confluence page and NVDA | Check in the next live pass | UI_AUDIT F27, F28 |
| L5 | low | Plan, Changes | A success flag on every tick may feel busy | flags.js | Watch in the live pass; drop the success flag if noisy | new |

## Verdict
Open high: 0 | Open medium: 0 | Criteria passing: 7/8 (live check partial)
Decision: LOOP for one item only: screenshots of the draft and setup screens once RAM allows, then update the Marketplace listing images. No code task is open.

## Lessons for LEARNINGS.md
- When a dialog reads a shared error, tie it to that dialog's own action or it shows stale errors.
- Read the board's live state with `document.body.innerText` after a wait; screenshots and find fail when Chrome is short of memory.
