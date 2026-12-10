# For Garv when you're back (Codegeist 2026)

Questions and actions only you can do. Newest at the bottom.

1. **Idea:** per your AFK instruction I narrow to 2 ideas, Fable audits both and I build the better one. Override in IDEAS.md / FABLE_AUDIT.md if you disagree.
2. **Forge login (you type it):** create an API token at https://id.atlassian.com/manage-profile/security/api-tokens (name it `codegeist26`), then run `aforge login` in this folder and paste your email + token. `aforge` = Atlassian Forge CLI (your plain `forge` is Foundry).
3. **Provision the dev site:** after login, run `aforge site provision` (free, 90 days, one per account). This accepts Atlassian developer terms, so it's your call.
4. **Devpost form:** paste the submission form fields when you open "Enter a submission" so I can fill SUBMISSION.md exactly.

## Setup notes (done while you were AFK)
- Atlassian Forge CLI 14.2.0 installed in `%USERPROFILE%\.atlassian-forge` (not global, so it doesn't clash with Foundry's `forge`).
- It needs Node 22/24 and your system has Node 26, so a private Node 22 sits in `%USERPROFILE%\.atlassian-forge\node22`. The `aforge` command (in your npm folder) uses it automatically. Your system Node is untouched.

## Idea decision (made while AFK, per your instruction; override any time)
- **Top 2:** S1 AmendRadar (clinical-trial protocol amendment impact) and S2 RehabFlow (neurorehab programme governance). Full list and scores in IDEAS.md.
- **Fable verdict (FABLE_AUDIT.md):** AmendRadar 17/25, RehabFlow 15/25. RehabFlow loses on Impact (rehab clinics don't run on Jira) and on health data (outcome scores are health data; Atlassian bars it from Teamwork Graph; judges may mark privacy down). AmendRadar has no visible competitor (no Marketplace app, 0 public Codegeist repos) and is PHI-free.
- **Building: "Cutover"** (Fable's reinvention of AmendRadar): when a protocol amendment lands, show every trial site which protocol version it's cleared to run and what blocks the new one. Deterministic clause + Schedule-of-Activities diff, rule classification, editable playbook, human-approved task plan in Jira, site-by-gate board, soft gate on visit issues, Rovo agent + actions, same actions via rovo:mcp. Category: Specialized Industries. Bonus: Best Agents (primary), MCP (secondary).
- Your neurorehab background is the "why me" line in the video.
- **Q:** happy with Cutover, or switch? (Switching after ~day 3 costs a lot.)

## Status 9 Dec (end of AFK block)
- App code is complete and tested offline: 118 tests, code review and security audit done, all findings fixed. Details: PROJECT_STATE.md.
- **Blocker:** nothing can run on Atlassian until you do items 2 and 3 above (`aforge login`, `aforge site provision`). After that I run `aforge register`, `aforge deploy`, `aforge install --demo-site` and test every screen live.
- **Q:** create a GitHub repo for it (public or private)? Nothing is pushed yet; the rules don't require a repo, but judges like one.
- **Q:** Marketplace bonus ($1,500, needs a listing submitted for review): worth it? Fable advised only if it doesn't steal build time.
- **Q:** the video script's closing line about you (docs/VIDEO_SCRIPT.md, last row) needs your own words.
- FYI: Forge CLI usage analytics were set to off on this machine so the CLI can run unattended.

## Answers 9 Dec (from Garv, via the tracking session)
- Idea: **keep Cutover.** (answered)
- Repo: **public GitHub repo under black1plague2**, secret scan first, then push. (answered)
- Marketplace bonus: **go for it.** I prepare the listing pack (docs/MARKETPLACE_LISTING.md); Garv reviews and submits it himself. (answered)
- Forge login + site provision: Garv doing it now. (in progress)
- **Still open:** the video's closing line in your own words (docs/VIDEO_SCRIPT.md, last row).

## Video (9 Dec)
The video is being built now in `video/` (HyperFrames + GSAP, 12 scenes, 11 shader transitions; see video/EFFECTS_CHECKLIST.md). Three downloads need your yes:
1. **Voice for the 3 samples.** Option A (recommended): Kokoro, a free local voice model (about 340 MB download, runs offline). Option B: Microsoft Edge neural voices through the free `edge-tts` tool (no account, but the script text is sent to Microsoft). Option C: you record the narration yourself. Say A, B or C.
2. **Music.** OK to download one royalty-free track (YouTube Audio Library or Pixabay, licence saved in video/audio/LICENSES.md)?
3. **Fonts.** OK to download Newsreader and IBM Plex Sans from Google Fonts (free OFL licence, under 1 MB)? Without them the video uses Montserrat and IBM Plex Mono, which are built in.
- Still open: your closing line (it goes on the end card at 3:00).

## Answers 10 Dec (Garv, in chat)
- Voice: **Kokoro, local** (about 340 MB download OK). Make the 15 s sample first. (answered)
- Music: **yes, download one royalty-free track**, licence saved in video/audio/LICENSES.md. (answered)
- Fonts: **yes, download Newsreader and IBM Plex Sans** (OFL). (answered)
- Closing line: **keep the current line** in docs/VIDEO_SCRIPT.md. (answered)
