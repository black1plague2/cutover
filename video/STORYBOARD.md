# Cutover video storyboard (target 3:10, limit under 5:00)

1920x1080, 30 fps. All data is fictional (said on screen in beat 4).
Re-timed 10 Dec to the real voice: the cut is 123.6 s. Scene starts: hook 0, problem 7.0, title 19.6, setup 24.1, diff 34.6, plan 50.1, flow 64.3, board 74.3, clear 85.5, rovo 93.0, forge 105.2, end 115.6 (from `tools/retime.py`). The times in the table are the original plan.

| # | Time | Scene id | Visual | Voice (draft) | Effects |
|---|---|---|---|---|---|
| 1 | 0:00-0:07 | s-hook | Black-ink canvas. "Visit 3. Site S02." slams in word by word. A version chip "v1.0" drops, glitches, turns amber. Counter "41 days since v2.0 was approved" counts up. | "Site two just ran Visit 3 on the old protocol. The new one was approved 41 days ago." | kinetic type, counter, riser into hit |
| 2 | 0:07-0:24 | s-problem | Four site lanes draw left to right. Each lane flips v1.0 to v2.0 at a different time; the overlap glows amber and is labelled "mixed-version window". "spreadsheets and PDF checklists" gets a marker sweep, "deviations" gets scribbled. | "Every protocol amendment opens a window where sites run different versions. Today that cutover lives in spreadsheets and PDF checklists, and that's where deviations come from." | self-drawing lanes, marker sweep, scribble |
| 3 | 0:24-0:30 | s-title | "Cutover" builds letter by letter in Newsreader; tagline "Every site on the right protocol version." with a hand-drawn circle around "right". | "This is Cutover." | kinetic type, circle |
| 4 | 0:30-0:44 | s-setup | Browser frame flies in with live Jira footage (Cutover project page, sample study). Camera slow push-in to "Load sample study". Callout chip "Inside Jira. Built on Forge." and a "fictional data" tag. | "It's a Forge app inside Jira and Confluence, for the study teams who already run their trials there. Everything here is fictional sample data." | browser mockup, zoom, callout |
| 5 | 0:44-1:06 | s-diff | Confluence page footage: camera pans down to the Schedule of Activities. Cut-in (parallax) to Cutover's "What changed" list. Counter 0 to 6 changes. Burst lines around "rule-based, no AI guesswork". | "When someone edits the protocol page, Cutover compares the two versions clause by clause and cell by cell. Six changes, each classified by a visible rule. No AI guesswork, and you can override any of them." | pan, parallax, counter, burst |
| 6 | 1:06-1:26 | s-plan | Plan footage, camera glides across task rows. Counter "32 tasks" counts up. Marker sweep on "only after a person approves". | "From a playbook, it proposes the work for every site: ethics, consent, training, systems. Only after a person approves are 32 Jira tasks created, each citing the clause that changed." | glide, counter, marker sweep |
| 7 | 1:26-1:44 | s-flow | The flow draws itself: Amendment, then Tasks per site, then Site cleared, then Visit flagged, then Rovo reminder. Each node pops in as its connector line arrives. | "That's the loop: amendment, tasks, clearance, and a gate on every booked visit." | SVG path draw, staggered nodes |
| 8 | 1:44-2:06 | s-board | Board footage with parallax layers: readiness matrix behind, a floating visit-issue comment card in front ("Site S02 is not cleared for v2.0"). Camera zooms to S02 row; "v1.0" scribbled, "Open (4)" circled. | "The board shows which version each site may run. And the gate follows the work: a visit booked at a site that isn't cleared gets flagged right on the Jira issue." | parallax, zoom, scribble, circle |
| 9 | 2:06-2:20 | s-clear | S01 tasks tick done one by one; the S01 tile turns green with one warm overshoot; counter "1 of 4 sites cleared". | "Close the last task and Site one is cleared, automatically, from a Jira trigger." | counter, success pop, riser |
| 10 | 2:20-2:46 | s-rovo | Rovo chat footage: question, answer with three visits at risk. Then the reminder: Rovo's confirm step zooms in, the posted Jira comment card slides up. Marker sweep "asks before it acts". | "Ask Rovo which sites can run version two and which visits are at risk. Ask it to chase a task, and it asks before it acts, then posts the reminder in your name." | zoom, slide-up card, marker sweep |
| 11 | 2:46-3:00 | s-forge | Architecture build: Jira page, issue panel, Confluence byline, triggers, queue, Rovo agent, MCP server tiles snap into a grid around a Forge core. "No data leaves Atlassian" gets a circle. | "All of it runs on Forge. No data leaves Atlassian, and the same read-only tools are open to your own agents through MCP." | staggered grid build, circle |
| 12 | 3:00-3:12 | s-end | Logo lockup, Garv's closing line in his own words, "Codegeist 2026". Final fade to ink. | (Garv's closing line) | kinetic type, fade out |

## Transitions (all WebGL shaders from @hyperframes/shader-transitions)
| At | From → to | Shader | Why |
|---|---|---|---|
| 6.6 s | hook → problem | glitch | a broken rulebook |
| 23.6 s | problem → title | cinematic-zoom | the reveal |
| 29.6 s | title → setup | whip-pan | primary, "next" |
| 43.6 s | setup → diff | whip-pan | primary |
| 1:05.6 | diff → plan | whip-pan | primary |
| 1:25.6 | plan → flow | sdf-iris | topic change to the big picture |
| 1:43.6 | flow → board | whip-pan | primary |
| 2:05.6 | board → clear | ripple-waves | the payoff moment |
| 2:19.6 | clear → rovo | whip-pan | primary |
| 2:45.6 | rovo → forge | domain-warp | topic change |
| 2:59.6 | forge → end | light-leak | warm outro |

## Audio
- Voice: natural voice picked by Garv from 3 samples (`narration/sample-15s.txt`).
- Music: one royalty-free bed (needs Garv's OK to download), ducked about 12 dB under the voice.
- SFX (generated locally, no download): whoosh on every transition, soft UI click on each callout, riser before beats 3, 9 and 11, a low hit on the hook slam.
- Master: about -14 LUFS integrated, true peak under -1 dBTP.

## Footage shot list (captured 10 Dec in Chrome, 1489 x 812 stills)
1. Setup screen with the Clinical Operations space picked. Done.
2. Confluence protocol page with the Cutover byline open, joined to the Schedule of Activities below it so the camera can pan. Done.
3. Changes tab with all 6 changes and their rule lines. Done.
4. Plan tab before approval. Done.
5. Board after approval, 0 of 4 sites cleared. Done.
6. Visit issue TRIAL-2 with the gate panel. Captured 11 Dec as footage/06-issue.jpg (panel: Site S02 is not cleared for protocol v2.0, 8 open tasks). In index.html since 11 Dec: it slides in over the board at about 80.7 s with a slow push in.
7. Rovo answer: all 4 sites and the 4 visits at risk. Done. The reminder confirm step was not posted, so the reminder is a card in the video.
