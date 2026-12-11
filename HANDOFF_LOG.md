> DRAFT 2026-12-08 — review with Garv

# Handoff log
## <date> iteration <n>
- Done:
- State of build (working/broken, how to run):
- Tests (see TEST_LOG):
- Next steps (ordered, each 1 line):
- Open questions for Garv:
- Branches / worktrees / last commit:

## 2026-12-11 install link test passed
- Share link installed on a new site under a second account (Brave). Judge steps 1 to 5 pass on production 2.1.0; Rovo not on that site. Details in docs/TEST_LOG.md. Judge guide now says to add the issue panel once from the app menu.
- Open (low): 'Some tasks are not in Jira yet' shows briefly while the queue is still working.

## 2026-12-11 sharing turned on
- Garv chose to stop storing the approver's account ID so the personal data answer is a true No: src/resolvers/index.js no longer saves approvedBy (the ID is still checked); test updated; 133 tests pass; deployed to production as 2.1.0. Development still runs the older build.
- Developer console, Distribution: Sharing with anyone; Company 'Independent developer'; support = GitHub issues; privacy = docs/PRIVACY.md on GitHub; personal data No. Installation link generated; Garv copies it (the browser tool hides its query string).
- Console warning: a Marketplace submission disables the install link; noted in docs/MARKETPLACE_LISTING.md.
- Next: Garv pastes the link, then install it on a second site he provides.

## 2026-12-11 deck, iteration 2
- Slides 09 and 10 regenerated; deck rebuilt. Audit: 0 high, 0 medium, 6 low accepted (audits/deck-iter-1.md). Deck is done unless production screenshots replace the Dev tagged ones.

## 2026-12-11 deck, direction B
- Garv picked B (cut paper) and generated the 10 slides in ChatGPT from deck/prompts/B/CHAT_PROMPTS.md. Saved to deck/slides/, built deck/Cutover.pptx and deck/Cutover.pdf.
- Audit audits/deck-iter-1.md: 0 high, 2 medium (robot icon on slide 09; unmeasured 'Fewer deviations' on slide 10), 6 low. Waiting on Garv for D1 and D2.

## 2026-12-11 submission prep (no Codex)
- Facts: the four Tufts CSDD 2024 figures (76%, 3.3 amendments, 260 days, 215 days) are confirmed word for word in the paper's abstract (Europe PMC, PMID 38438658; full text paywalled). docs/FACTS.md lists what may be quoted; slide 2 now uses 215 days with its citation. The $1 million, $141k/$535k and 89 day figures stay out.
- Marketplace: six 1840x900 listing screenshots in docs/listing/ from the real footage; highlight text and image names filled in docs/MARKETPLACE_LISTING.md.
- Devpost: SUBMISSION.md is ready to paste (story, tech requirement, Rovo and MCP bonus write ups, judge steps, checklist). Three links left: installation link, YouTube, listing.
- Install link test: production deployed 11 Dec with Garv's OK (version 2.0.0, 133 tests pass, eligible for Runs on Atlassian). Still to do: turn on sharing in the developer console (sign in), and install on a second site (Garv creates it).
- Open for Garv: production deploy, sharing link, second site, video OK, YouTube yes, deck look, submit yes.

## 2026-12-11 render 4 and deck prep
- Render 4 (Garv: "Again"): Rovo pointer gone; frames at 97, 99, 101 and 103 s clean. 123.6 s, -14.1 LUFS, true peak -1.4 dBFS, no silence. No open video findings.
- Deck text prep for the new Codex workflow: deck/SLIDES.md (10 slides, exact copy, two directions), deck/prompts/ (4 preview prompts and REFS.md), deck/refs/ (real screenshots as PNG). Codex not called: it is at its ChatGPT usage limit until 10:10 PM on 11 Dec; generate the 4 previews after the reset.
- Not used on slides yet: the industry figures in FABLE_AUDIT.md are marked "verify first".

## 2026-12-11 video re-render (shot 06, no pointers or scrollbars)
- Done: real issue screenshot (footage/06-issue.jpg) replaces the made up gate card in the board scene, with a slow push in. Pointers painted out of 03-changes and 04-plan; browser scrollbars painted out of every Chrome still; the inner Confluence scrollbar painted out of 07-rovo. The plan callout moved to the top right so it no longer sits on the captions.
- Video audit (Opus, 3 renders, cap 3): render 3 of 3: 123.6 s (2:03.6), -14.1 LUFS, true peak -1.4 dBFS, no silence over 0.5 s at -40 dB, 109 MB; shot 06 lands at about 80.7 s on "flagged right on the Jira issue"; no browser or inner scrollbars and no pointers in the plan or changes shots. One low finding left: a mouse pointer over the Rovo text box near 99 s. It is now painted out of footage/07-rovo.jpg, but the cap is reached, so it shows in this render until Garv approves a 4th render.
- Files: video/renders/cutover.mp4 (master), video/renders/cutover-preview.mp4 (720p for phone); both kept out of git.
- Next steps: Marketplace listing images, F28 (NVDA), Fable checkpoint audit before submit.
- Branch: build/cutover.

## 2026-12-11 issue panel and MCP check
- Done: after Garv answered the Jira survey, checked the Cutover issue panel live on TRIAL-2 (S02 not cleared for v2.0, lists 8 open tasks) and saved shot 06 (video/footage/06-issue.jpg, not wired in yet). Read only check in admin: Cutover Details tab shows "Expose tools to MCP-compatible apps: Enabled" (development install, version 2.7.0).
- State of build: working, nothing changed on the site.
- Next steps: wire shot 06 and paint out the plan cursor in one re render (waits on Garv's yes); an external MCP client call needs Garv's OAuth sign in; Fable audit before submit.
- Branch: build/cutover.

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

- 11 Dec 2026: Cutover submitted to Codegeist 2026 (https://devpost.com/software/cutover-wag4vp), video https://youtu.be/JSvUSONq9FM public. Edits allowed until 22 Dec 12:00 PT. See RESULT.md.
