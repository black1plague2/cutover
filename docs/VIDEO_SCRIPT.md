# Cutover demo script (target 3:30, hard limit 4:50)

> Update 10 Dec: the built video is 2:04 (123.6 s). The spoken lines in use live in `video/narration/script.json`, voiced by Kokoro af_heart (Garv's pick). The closing card shows Garv's line; the voice speaks only its first sentence. The table below is the original long plan.

Rules from the organisers' 8 Dec update: under 5 min, show the real app inside Jira/Confluence, call out Forge use and bonus features, public on YouTube. No copyrighted music. All data is fictional (say so on screen once).

Voice: Kokoro af_heart (Garv picked it 10 Dec), plain English, fast. No dead air (cut any pause over 0.5 s).

| Time | Screen | Voice-over (draft) |
|---|---|---|
| 0:00-0:15 | Title card: "Cutover. Every trial site on the right protocol version." Then a Confluence protocol page. | "When a clinical-trial protocol changes, every site has to switch versions safely. Until it does, it's running two rulebooks at once, and that's where protocol deviations come from." |
| 0:15-0:35 | Stat card (sourced on screen): amendments per protocol and the mixed-version window, Tufts CSDD 2024 (exact figures checked before recording). | "Most protocols now get amended, often several times, and sites run on different versions for months. Today that cutover is managed in spreadsheets and PDF checklists." |
| 0:35-0:50 | Jira project, Cutover page, empty state, "Load sample study". | "Cutover is a Forge app for study managers and clin-ops leads at CROs and site networks who already run Jira. The protocol of record stays in the eTMF; the team's working copy lives in Confluence." |
| 0:50-1:30 | **Wow take, one continuous shot:** edit Visit 3 / ECG cell and one exclusion criterion in Confluence, Publish. Byline shows "Amendment detected". Cut to the Cutover board: 6 changes with before/after, each with a class and the rule that fired. | "I change one cell in the Schedule of Activities and tighten an exclusion criterion. Cutover diffs the two page versions clause by clause and cell by cell, with no AI guesswork. Every change is classified by a visible rule, and I can override it." |
| 1:30-2:00 | Plan review: tasks per site and gate (ethics, consent, training, systems), edit one due date, Approve. Issues appear in Jira (queued). | "From an editable playbook, Cutover proposes the work: ethics submission, consent form update, re-consent, training, systems. A person reviews and approves. Only then are Jira tasks created, each citing the exact clause that changed." |
| 2:00-2:30 | Board matrix: 4 sites x 4 gates, all amber; "days in mixed version" counter. Open a "Visit 3, Site 02" issue: red banner "Site S02 is not cleared for v2.0: ethics, training open". | "The board shows which version each site may run. And the gate follows the work: a visit booked at a site that isn't cleared gets flagged right on the issue." |
| 2:30-3:00 | Rovo chat: "Which sites can run v2.0 today?" agent answers with sites and links. Then "What's blocking S02?" | "The Cutover Analyst Rovo agent answers from the same records, so chat and board never disagree. It can preview a plan but never approves one." |
| 3:00-3:20 | External MCP client calling `get-site-readiness` (same answer). Show skill.md. | "The same five tools are exposed through Rovo MCP, so a team's own agents can ask Cutover too." |
| 3:20-3:40 | Close Site 01's last task, tile turns green, "1 of 4 cleared". | "Close the last task and Site 01 is cleared. The mixed-version window shrinks site by site." |
| 3:40-4:00 | Architecture slide: Forge modules, Runs on Atlassian (no egress, no external AI), Forge storage. | "It's all on Forge: a Jira project page, issue panel, Confluence byline, triggers, a queue, a Rovo agent and an MCP server. No data leaves Atlassian, and it works even without Rovo." |
| 4:00-4:15 | Closing card: name, category, bonus prizes. | "Cutover: shorter mixed-version windows, fewer deviations. I'm Garv; I build clinical and neurorehab software." (Garv to adjust this line in his own words.) |

Checks before recording: stat figures re-verified against the paper PDF; sample study loaded fresh; Rovo available on the demo site; MCP external exposure enabled on the recording site.

## Production standard (Garv, 9 Dec)

The script above becomes a produced video, not a screen read:
1. **Skills:** hyperframes, hyperframes-cli, gsap, hyperframes-registry, media-use, storytelling. Use brag and website-to-hyperframes as polish references.
2. **Visuals:**
   - Hook in the first 5 s: a site running the wrong protocol version.
   - Real footage from one-atlas-vacv, framed inside animated scenes.
   - An animated flow: amendment, then site clearance, then the Rovo reminder.
   - Kinetic type, UI zooms and callouts, transitions, word-synced captions, and branded title and end cards.
   - Stay within the length limit above.
3. **Audio:**
   - Natural voiceover: a 15 s sample in 3 voices for Garv to pick.
   - Garv's own closing line.
   - Royalty-free music ducked under the voice, subtle SFX, normalised to about -14 LUFS.
4. **Audit before showing Garv:** frames every 2 s, loudnorm stats, a Fable critic pass and at least 2 iterations. Nothing is uploaded without his yes.
5. **RAM:** run agent-fleet-guard first; never render while another session renders.

Before recording, reset and reload the sample so the site names are plain.
