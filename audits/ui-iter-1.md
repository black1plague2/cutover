# UI audit, iteration 1 (code review only, no live render)

Scope: app/src/frontend (board, issue panel, byline, shared components). Checked against Impeccable's Operate-mode checklist and Forge UI Kit limits.

## Fixed
- High: gate and status colour carried by Lozenge text as well (Done, Open (n), n/a, Cleared for vX, Running vX), so state never depends on colour alone.
- High: all destructive or irreversible actions (approve plan, reset study, analyse newer version) go through a confirm Modal that states the effect.
- High: every resolver error shows in a SectionMessage with Retry; first load shows a Spinner; no raw errors or stacks.
- Medium: nullable fields guarded (before/after, dueDate, site names, versions); dates rendered as "9 Dec 2026"; overdue is bold danger text with the word "overdue".
- Medium: Select, Toggle and Table all carry labels or captions for screen readers.
- Medium: polling stops after 60 s and offers "Retry creating tasks" instead of looping.
- Low: copy is sentence case, plain, no exclamation marks, sample data marked fictional, no compliance claims.

## Open
- Medium: "Reset study" is a subtle button, not an overflow menu (Popup menu API not verified without a live Forge render).
- Medium: the draft footer sits below the tabs; UI Kit has no sticky positioning.
- Medium: visit-issue panel cannot link blocking tasks until the resolver returns `blockingTasks: [{issueKey, summary}]` (the code renders them when present).
- Low: nothing verified visually; Toggle onChange event shape and xcss border tokens need one check on first `forge tunnel`.
