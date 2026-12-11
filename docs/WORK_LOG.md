# Work log

## 11 Dec, deck
- Saved Garv's 10 direction B slides, built the pptx and pdf, wrote audits/deck-iter-1.md.

## 11 Dec, submission prep
- Checked the industry figures against the Tufts 2024 abstract and wrote docs/FACTS.md; slide 2 gets the 215 day figure.
- Made six listing screenshots (docs/listing/) and refreshed docs/MARKETPLACE_LISTING.md.
- Wrote SUBMISSION.md ready to paste, with the Rovo and MCP bonus write ups and judge steps.
- Production deploy for the share link refused by the permission check; left for Garv.

## 11 Dec, render 4 and deck prep
- Fourth render to clear the last pointer (Rovo shot); clean.
- Wrote deck/SLIDES.md, two directions (protocol paper, cut paper sites), the four template preview prompts and the screenshot list.

## 11 Dec, video re-render
- Put the real issue panel screenshot into the board scene in place of the made up card, with a slow push in.
- Painted out the mouse pointers (plan and changes shots) and every scrollbar in the footage; moved the plan callout off the captions.
- Three renders with one worker, each mastered to -14 LUFS and checked frame by frame.

## 11 Dec, issue panel and MCP check
- Garv answered the Jira first visit survey and turned on MCP exposure. Captured shot 06 on TRIAL-2 (two screenshots joined, scrollbar cropped) and confirmed the MCP setting read only.
- Admin menu has moved: org admin now groups MCP under Connectors; the per app switch is on the site's Connected apps > View app details > Details tab, Tools section. JUDGE_SETUP.md updated with the real label.

## 10 Dec, full video render
- Closed Chrome to free memory, rendered with one worker (2.2 GB free was enough), then mastered the audio to -14 LUFS and re-encoded at CRF 18 for a 109 MB file.

## 10 Dec, video footage and Rovo fix
- Captured Chrome stills for shots 01 to 05 and 07; joined the Confluence page top and its Schedule of Activities into one tall image; retuned all six camera moves; painted out two cursors.
- Live Rovo check found the agent passing a guessed key ("CARDIA2"), which returned "No Cutover study is set up". Fixed in src/rovo/actions.js and the agent prompt; deployed.
- Reset and reloaded the sample study to capture the setup, changes and plan screens, then approved the plan again (32 tasks).

## 10 Dec, iteration 4 (UI round)
- Built the UI_AUDIT.md fixes: board status as plain text, approve bar above the tabs, one labelled checkbox per plan task, plain rule sentences, real labels, dialog errors, Rovo reply format, plainer copy (293e304).
- Added save flags, kept old errors out of new dialogs, widened the plan Actions column (4899340 and this commit).
- Opus audit: audits/iter-4.md, 0 high, 0 medium. The Fable re-audit stopped at the usage limit and was cancelled by Garv's change of process.
