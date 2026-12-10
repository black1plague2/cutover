# Test log

## 10 Dec, video footage and Rovo fix
- `npx vitest run test/integration/rovo.test.js test/integration/rovo-acting.test.js`: 14 passed (unknown key test now expects the fallback).
- Live: Rovo in Confluence answered with all 4 sites and 4 visits at risk after the deploy. Byline popup shows "v2.0, 0 of 4 sites cleared, Open Cutover board" (F27 verified).
- Video: hyperframes lint 0 errors; stills at 11 moments checked for framing.

## 10 Dec, iteration 4
- `npx vitest run`: 133 passed. All 20 frontend files compile (esbuild). `aforge lint`: no issues.
- Live: board page text read after deploy shows the new status words, headers and visit note. Draft and setup screens not shown live (would need a study reset). Screenshots blocked by low RAM.
