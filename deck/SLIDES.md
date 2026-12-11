# Cutover deck: slide list, exact copy and briefs

Audience: Codegeist 2026 judges and Marketplace readers. A deck is not required by the rules (BRIEF.md); this one supports the video and the Devpost page.
Format: 10 full bleed 16:9 poster slides, 1920x1080 or 2048x1152, one image per slide. Generated with Codex (ChatGPT sign in), one slide per call, after the template preview is picked.
Sources: README.md, FABLE_AUDIT.md, video/DESIGN.md, real screenshots in deck/refs/ (copied from video/footage/, pointers and scrollbars already painted out).

## Copy rules
- Plain words, no hyphens or dashes in visible text, no "demo", "MVP" or "mock".
- Every screen shown is real (deck/refs/). Never invent screens, features or numbers.
- The sample study is fictional; any slide showing it says "fictional sample" once.
- Industry figures come only from docs/FACTS.md (checked 11 Dec against the Tufts CSDD 2024 paper). Slide 2 uses the 215 day figure with its citation; nothing else.

## Slides

### 01 Cover
- Headline: "Cutover"
- Line: "See which trial sites are cleared to run the new protocol version."
- Footer: "Built on Atlassian Forge · Codegeist 2026"
- Brief: one calm scene that sets the grammar: the four sites (S01 Boston, S02 Madrid, S03 Melbourne, S04 Pune) as a quiet row, two on v1.0 and moving to v2.0, the real board screenshot as a framed card. Lots of empty space.
- Refs: 05-board.png

### 02 Problem
- Headline: "Sites don't switch on the same day."
- Body: "When a protocol changes, some sites follow the old rules while others follow the new ones. That gap is where trial mistakes come from. Today it is tracked in spreadsheets and PDF checklists."
- Figure: "215 days" with the line "Average time sites run on different protocol versions" and the small source "Tufts CSDD, Ther Innov Regul Sci 2024"
- Brief: a timeline where four site rows change from "v1.0" to "v2.0" at different points; the overlap band in amber labelled "mixed versions". A loose spreadsheet and PDF checklist drawn to the side.
- Refs: none

### 03 Who it is for
- Headline: "For the team that already plans in Jira."
- Body: "Study managers and clinical operations leads at research organisations, site networks and hospital trial units."
- Note: "The official protocol stays in your document system. Cutover works from your working copy in Confluence."
- Brief: a desk scene: a study manager with a laptop showing Jira, a printed protocol with sticky tabs.
- Refs: none

### 04 How it works
- Headline: "From a protocol edit to a cleared site."
- Steps (exact): "1 Edit the protocol page in Confluence" · "2 Cutover finds every changed clause and table cell" · "3 It proposes tasks per site from a playbook" · "4 A person approves, tasks appear in Jira" · "5 The board shows which sites are cleared" · "6 A visit at an uncleared site gets flagged"
- Brief: one path with six stops, drawn objects at each stop (page, magnifier on a table cell, checklist, approval stamp, board, flagged visit card). Arrows in order, left to right.
- Refs: none

### 05 What changed
- Headline: "It reads the protocol like a checklist."
- Body: "Clause by clause and cell by cell, so a small edit deep in a long page still shows up. Every change shows the rule that sorted it, and a person can override it."
- Brief: the real Confluence page and the real changes screen side by side, one changed table cell circled by hand.
- Refs: 02-confluence.png, 03-changes.png

### 06 The plan
- Headline: "Nothing happens without a person."
- Body: "Cutover proposes 32 Jira tasks across 4 sites. They are created only after someone clicks Approve plan."
- Brief: the real plan screen in a frame, a hand pointing at the Approve plan button (drawn, not a cursor).
- Refs: 04-plan.png
- Fact check: 32 tasks and 4 sites match the sample study (video and plan screenshot).

### 07 The gate (preview content slide)
- Headline: "The gate follows the work."
- Body: "Every site has four gates: ethics, consent, training and systems. A visit booked at a site that isn't cleared gets flagged on the Jira issue itself."
- Labels: "Readiness board" (on the board card) · "Visit issue TRIAL-2" (on the issue card) · "Site S02 is not cleared for protocol v2.0" (callout)
- Brief: the real board as the large card, the real issue panel overlapping it at the right; four small gate marks (ethics, consent, training, systems) along the bottom.
- Refs: 05-board.png, 06-issue.png

### 08 Rovo
- Headline: "Ask in chat. Get the board's answer."
- Body: "The Cutover Analyst agent in Rovo reads the same records as the board. It drafts a reminder on an overdue task and posts only after you confirm."
- Brief: the real Rovo screen in a frame, a speech bubble with the question "Which sites can run v2.0?"
- Refs: 07-rovo.png

### 09 Inside Atlassian
- Headline: "Everything stays inside Atlassian."
- Body: "No outside servers, no outside AI, and no participant data at all."
- Parts (exact): "Jira project page" · "Jira issue panel" · "Confluence byline" · "Rovo agent and seven actions" · "Rovo MCP server, six read only tools" · "Triggers and a queue" · "Forge storage"
- Brief: one Atlassian boundary drawn as a single outline; the seven parts placed inside as simple labelled objects, Confluence on the left, Jira in the middle, Rovo on the right, arrows only where data really flows (page edit to trigger, queue to Jira issues, Rovo and MCP reading stored records).
- Refs: none

### 10 Close
- Headline: "Cutover"
- Line: "Shorter mixed version windows. Fewer deviations."
- Footer: "Try it: install, open a Jira project, click Load sample study."
- Brief: the four sites again, now all on v2.0 and cleared (green), echoing the cover.
- Refs: none

## Template preview (step one)
Cover (01) and the gate slide (07), each in direction A and direction B: 4 images. Garv picks one direction, then the other 8 slides are generated in it.
Prompts: deck/prompts/01-cover-A.txt, 01-cover-B.txt, 07-gate-A.txt, 07-gate-B.txt.

## Directions

### A. Protocol paper (restrained editorial)
- Feel: a well kept protocol binder on a clean desk. Calm, light, exact.
- Palette: warm paper #F6F3EC field; ink navy #172B4D for text and line work; cleared green #1F8A5B (a darker sibling of the video's #3DD68C, for light backgrounds); amber #C9851F only for "not cleared" or "old version". No other colours apart from the screenshots.
- Type: editorial serif headline (like Newsreader), clean sans body (like IBM Plex Sans), mono for versions and site codes (like IBM Plex Mono).
- Illustration: fine single weight ink line drawings, slightly hand drawn: paper pages, a small redline mark, site pins, tick boxes. Subtle paper grain only.
- Screenshots: placed flat in thin off white paper frames with a soft, short shadow and one strip of masking tape; never tilted more than 2 degrees.
- Motifs: the four site codes S01 to S04, version tags "v1.0" and "v2.0", four gate tick boxes.
- Layout: generous margins (at least 8% each side), one focal point, text block on the left third.

### B. Cut paper sites (cut paper world)
- Feel: a tidy paper model of a trial network. Warm, tactile, still professional.
- Palette: sand #EDE6D6 field; navy #1D2B44 for text; sage #8FB59A and deep green #2F7D57 for cleared; muted amber #D9A441 for not cleared; one pale blue #DCE6F0 for depth.
- Type: bold geometric sans headline (like Montserrat 700), plain sans body, mono for codes.
- Illustration: flat matte cut paper layers with small soft drop shadows: four small paper buildings for the sites, each with four little gate doors; a paper ribbon that runs from "v1.0" to "v2.0". No gloss, no gradients.
- Screenshots: mounted as paper cards with a thin white border, slightly lifted from the page.
- Motifs: buildings S01 to S04, gate doors (ethics, consent, training, systems), the version ribbon.
- Layout: the paper scene along the bottom or right, text block top left, plenty of empty sand.

## Both directions: never
Glossy 3D blobs, neon glows, purple or blue gradient haze, holograms, glowing brains, robots, lens flare, stock people in lab coats, fake charts, invented UI, invented numbers.
