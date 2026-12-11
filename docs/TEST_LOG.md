# Test log

## 11 Dec, install link test on a second site
- Second account and new site (Garv created both; Brave). Installed Cutover from the share link (production 2.1.0); Confluence connected without an extra step.
- Judge steps: Load sample study ok (page, 4 sites, 5 visits). Publish sample v2.0: 6 changes, 32 tasks, 4 sites. Approve plan: 32 issues created (KAN-6 to KAN-37) in about a minute. Visit 3 at S02: gate comment and the Cutover panel (no Dev tag) listing the 8 open S02 tasks. S01's 8 tasks to Done, Refresh status: S01 Cleared, running v2.0, heading '1 of 4 sites cleared for v2.0'. PASS.
- Rovo: no Rovo on this plain site; not tested here (verified on one-atlas-vacv earlier).
- Findings (low): (1) while the queue finished, the board showed 'Some tasks are not in Jira yet' with Try again at 27 of 32; it cleared on its own. Consider softer wording while tasks are still queued. (2) On a fresh site the issue panel must be added once from the issue's app menu; judge guide updated.

## 11 Dec, sharing
- npx vitest run: 133 passed after removing the stored approver ID (flow test now asserts approvedBy is absent). aforge deploy -e production: 2.1.0, Runs on Atlassian eligible.
- Console reload shows Sharing with anyone and an installation link. Install on a second site: not run yet.

## 11 Dec, submission prep
- Facts: 4 of 4 Tufts figures found word for word in the abstract (Europe PMC REST record). ACRP Aug 2026 page read: 3.3, 87% (WCG MAGI 2025) and $1 million found; 76%, 260 and 215 not in it.
- Listing images: 6 files, each 1840x900, Rovo image checked by eye.
- aforge: logged in; production last deployed 9 Dec; one install (development, one-atlas-vacv). Production deploy 11 Dec after `npx vitest run` (133 passed): deployed, version 2.0.0, Runs on Atlassian eligible. Install link test not run.

## 11 Dec, render 4
- 123.6 s, -14.1 LUFS, true peak -1.4 dBFS, silencedetect 0 gaps. Rovo frames 97 to 103 s: no pointer, no scrollbar. Preview 7.6 MB.

## 11 Dec, video re-render
- `npx hyperframes lint`: 0 errors (1 warning, file length).
- Render 3: 123.6 s, -14.1 LUFS integrated, true peak -1.4 dBFS (ebur128), silencedetect at -40 dB: 0 gaps. Frames checked at 3, 20, 26, 36, 45, 51, 55, 60, 63, 70, 78, 81.5, 84, 90, 97, 99, 102, 108 and 118 s. Open low: pointer near 99 s (fixed in the footage, not yet rendered). Preview: renders/cutover-preview.mp4, 720p, 7.7 MB.

## 11 Dec, issue panel and MCP check
- Live: TRIAL-2 Cutover panel shows "Site S02 is not cleared for protocol v2.0", still open Ethics, Consent, Training, Systems, and 8 task links (TRIAL-90, 91, 97 to 101, 70). Issue panel verified.
- Live, read only: Connected apps > cutover (DEV, 2.7.0) > Details > Tools: "Expose tools to MCP-compatible apps: Enabled". No external client call made (needs an OAuth sign in by Garv).

## 10 Dec, full video render
- Render: 123.6 s, 1920x1080, 30 fps, exit 0.
- Loudness after master: -14.12 LUFS, true peak -1.35 dBTP (target -14, under -1).
- silencedetect (-40 dB, 0.5 s): no silent stretches.
- Frames at 13 transition points and 5 post-cut points: shaders render, footage and captions show. One low finding: cursor in the plan shot near 50 s.

## 10 Dec, video footage and Rovo fix
- `npx vitest run test/integration/rovo.test.js test/integration/rovo-acting.test.js`: 14 passed (unknown key test now expects the fallback).
- Live: Rovo in Confluence answered with all 4 sites and 4 visits at risk after the deploy. Byline popup shows "v2.0, 0 of 4 sites cleared, Open Cutover board" (F27 verified).
- Video: hyperframes lint 0 errors; stills at 11 moments checked for framing.

## 10 Dec, iteration 4
- `npx vitest run`: 133 passed. All 20 frontend files compile (esbuild). `aforge lint`: no issues.
- Live: board page text read after deploy shows the new status words, headers and visit note. Draft and setup screens not shown live (would need a study reset). Screenshots blocked by low RAM.
