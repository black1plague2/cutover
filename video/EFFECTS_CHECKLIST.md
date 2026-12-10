# Effects checklist (pass/fail gate)

Each row says where the effect lives in `index.html` and the second it appears. The Fable critic checks every row against rendered frames; an unticked row means another iteration before Garv sees the video.

Status key: **built** = in the composition and lint-clean; **seen** = visible in snapshot stills (`hyperframes snapshot`, iteration 1: 16 frames); **verified** = checked in a full render by the Fable critic (not yet).

| # | Requirement | Where (timestamps in the 123.6 s cut, re-timed 10 Dec) | Status |
|---|---|---|---|
| 1 | GSAP motion on every element, eased entrances; nothing static for more than about 1.5 s | Every scene builds with `gsap.from` (3+ eases per scene). Static holds are covered by `ambient()` float (hook 2.3 s, problem 11.4 s, title 21.1 s, setup 26.4 s, plan 57.9 s, flow 70.4 s, clear 86.6 s, rovo 101.7 s, forge 107.4 s, end 116.9 s), camera drift on all footage, ghost text drift (0 s, 64.3 s) and per-frame grain jitter. Exits only in the end scene (122.7 s). | built; seen (3, 15, 36 s) |
| 2 | 3 or more transition types, including a shader | All 11 cuts are WebGL shaders, 7 types: glitch 6.5 s, cinematic-zoom 19.1 s, whip-pan 23.7/34.2/49.7/74/92.7 s, sdf-iris 63.8 s, ripple-waves 85.1 s, domain-warp 104.9 s, light-leak 115 s | built (shaders need a full render to verify) |
| 3 | Animated highlights on key claims | Marker sweep: "mixed version window" 8.2 s, "spreadsheets and PDF checklists" 15.3 s, "only after a person approves" 59.5 s, "asks before it acts" 99 s. Scribble: "deviations" 17.1 s. Hand-drawn circle: "right" 21.4 s, "v2.0" on the gate card 81.6 s, "No data leaves Atlassian" 109.8 s. Burst lines: "Rules, not AI guesswork." 43.8 s | built; seen (sweep 15 s, circle 26.5 s and 172 s, burst 57 s, gate ring 118 s) |
| 4 | Kinetic type for hook and key numbers; counters; the flow draws itself | Hook words slam in 0.4 s, "v1.0" drop and shake 1.4 s; counters: 41 days 2.7 s, 6 changes 40.7 s, 32 tasks 57.1 s, 1 of 4 cleared 88.6 s; title letters spread in 20.1 s; flow path draws 65 to 70 s with 5 nodes popping on arrival (64.9, 66, 67.2, 68.5, 69.7 s) | built; seen (v1.0 and counter 3 s, flow 95 s, 1 of 4 at 132 s) |
| 5 | Camera moves on live footage inside a browser frame | Browser mockup flies in with 3D tilt (24.4, 34.9, 39.8, 50.4, 74.5, 93.2 s). Zoom and pan keyframes on every footage layer (`camera()`): setup push-in 27.9 to 31.6 s, Confluence pan 34.6 to 43.1 s, changes zoom 39.7 s, plan glide 50.1 to 64.3 s, board zoom 77.4 to 80.4 s, Rovo zoom 97.2 to 100.5 s. Parallax: two browser layers at different speeds 39.7 to 49.5 s; board vs gate card 80.7 to 85 s | built; footage 02 to 07 still placeholders |
| 6 | Audio-reactive pulse or glow from the music | Per-frame `tl.set` maps music bass to every `.glow` scale and opacity and treble to the title rule (whole video) | built from the real music bed (MiroMaxMusic track, bands scaled to their 95th percentile) |
| 7 | Word-synced captions with active-word highlight | `#captions`: groups of up to 5 words, active word on a green pill, hard kill at each group end (from 0.4 s) | seen (one active word at a time, 15 to 160 s); timed to the real Kokoro clip lengths (word positions estimated inside each clip) |
| 8 | SFX: whooshes, UI clicks, risers; music ducked under a natural voice | `tools/build-sfx.mjs`: 11 whooshes on transitions, 14 clicks on callouts and ticks, risers at 18.4, 87.6 and 108.6 s, a low hit at 1.7 s (all generated locally, no downloads) | built: Kokoro af_heart voice (Garv's pick), music ducked by sidechain, SFX re-timed |
| 9 | One consistent grade and look | `#grade` vignette and `#grain` over every scene; footage filtered `contrast(1.04) saturate(0.92)`; one palette and two fonts from DESIGN.md | built; seen |

## Still needed before the first full render
1. Real footage for shots 02 to 07 (STORYBOARD.md shot list), captured as full-page screenshots so the camera can pan.
2. Done 10 Dec: voice (af_heart), music bed, sidechain ducking, real `audio-data.js`, captions on the real clip lengths.
3. Done 10 Dec: re-timed from 192 s to 123.6 s so the picture follows the voice (tools/retime.py).
4. Master the final render to about -14 LUFS, true peak under -1 dBTP, and check with `ffmpeg -af loudnorm=print_format=json`.
5. Render only when free RAM is above about 4 GB and no other session is rendering.

## Iteration log
- **Iteration 1 (9 Dec):** lint clean. Stills found 4 bugs, all fixed: "v1.0" never appeared (two `from` tweens fought), several caption words stayed lit (callbacks do not fire on seek; now `tl.set`), captions overlapped the browser frames, and the gate card sat too low. Audio pulse also moved to seek-safe `tl.set`.
- **Iteration 2 (10 Dec):** real voice, music and fonts in. Re-timed to 123.6 s (91 s of speech had left long silent stretches in 192 s). Stills at 11 moments: fonts render, captions sync, end card had the placeholder closing line (fixed: Garv's line on screen, first sentence spoken) and two visible hyphens (fixed). Mix before mastering: -16.9 LUFS, peak -1.2 dBFS. Open: footage 02 to 07 and the pre-audit setup shot (01) need a fresh capture of the new UI.
- **Iteration 3 (10 Dec):** real footage in for shots 01 to 05 and 07 (Chrome stills, joined Confluence page). Cameras retuned so no frame shows white past the image edge; Rovo camera right aligned on the answer panel; two stray cursors painted out. Stills checked at 26, 33.5, 38, 46, 54, 66, 77, 85, 97, 99 and 104 s. Open: full render and -14 LUFS master once RAM allows about 4 GB.
