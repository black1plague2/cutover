# Effects checklist (pass/fail gate)

Each row says where the effect lives in `index.html` and the second it appears. The Fable critic checks every row against rendered frames; an unticked row means another iteration before Garv sees the video.

Status key: **built** = in the composition and lint-clean; **seen** = visible in snapshot stills (`hyperframes snapshot`, iteration 1: 16 frames); **verified** = checked in a full render by the Fable critic (not yet).

| # | Requirement | Where (timestamps in the 192 s cut) | Status |
|---|---|---|---|
| 1 | GSAP motion on every element, eased entrances; nothing static for more than about 1.5 s | Every scene builds with `gsap.from` (3+ eases per scene). Static holds are covered by `ambient()` float (hook 2.2 s, problem 12.6 s, title 25.6 s, setup 32.6 s, plan 76.6 s, flow 96.6 s, clear 127.6 s, rovo 158.1 s, forge 168.6 s, end 181.6 s), camera drift on all footage, ghost text drift (0 s, 85.6 s) and per-frame grain jitter. Exits only in the end scene (190.6 s). | built; seen (3, 15, 36 s) |
| 2 | 3 or more transition types, including a shader | All 11 cuts are WebGL shaders, 7 types: glitch 6.1 s, cinematic-zoom 22.9 s, whip-pan 29.1/43.1/65.1/103.1/139.1 s, sdf-iris 84.9 s, ripple-waves 124.9 s, domain-warp 164.9 s, light-leak 178.8 s | built (shaders need a full render to verify) |
| 3 | Animated highlights on key claims | Marker sweep: "mixed-version window" 8.2 s, "spreadsheets and PDF checklists" 17.8 s, "only after a person approves" 78.8 s, "asks before it acts" 152.3 s. Scribble: "deviations" 20.2 s. Hand-drawn circle: "right" 26.0 s, "v2.0" on the gate card 118.0 s, "No data leaves Atlassian" 171.8 s. Burst lines: "Rule-based. No AI guesswork." 56.6 s | built; seen (sweep 15 s, circle 26.5 s and 172 s, burst 57 s, gate ring 118 s) |
| 4 | Kinetic type for hook and key numbers; counters; the flow draws itself | Hook words slam in 0.35 s, "v1.0" drop and shake 1.3 s; counters: 41 days 2.5 s, 6 changes 52.2 s, 32 tasks 75.4 s, 1 of 4 cleared 131.3 s; title letters spread in 24.3 s; flow path draws 86.8 to 95.8 s with 5 nodes popping on arrival (86.6, 88.7, 90.9, 93.1, 95.4 s) | built; seen (v1.0 and counter 3 s, flow 95 s, 1 of 4 at 132 s) |
| 5 | Camera moves on live footage inside a browser frame | Browser mockup flies in with 3D tilt (30.0, 44.0, 51.0, 66.0, 104.0, 140.0 s). Zoom and pan keyframes on every footage layer (`camera()`): setup push-in 34.6 to 39.6 s, Confluence pan 43.6 to 55.6 s, changes zoom 50.8 s, plan glide 65.6 to 85.6 s, board zoom 109.6 to 115.6 s, Rovo zoom 148.6 to 155.6 s. Parallax: two browser layers at different speeds 50.8 to 64.8 s; board vs gate card 116.1 to 124.6 s | built; footage 02 to 07 still placeholders |
| 6 | Audio-reactive pulse or glow from the music | Per-frame `tl.call` maps music bass to every `.glow` scale and opacity and treble to the title rule (whole video) | built on a synthetic 100 BPM pulse; regenerate `audio-data.js` from the chosen track |
| 7 | Word-synced captions with active-word highlight | `#captions`: groups of up to 5 words, active word on a green pill, hard kill at each group end (from 0.4 s) | seen (one active word at a time, 15 to 160 s); built on estimated timings; re-time from `hyperframes transcribe` once the voice exists |
| 8 | SFX: whooshes, UI clicks, risers; music ducked under a natural voice | `tools/build-sfx.mjs`: 11 whooshes on transitions, 14 clicks on callouts and ticks, risers at 22.0, 129.6 and 170.2 s, a low hit at 1.62 s (all generated locally, no downloads) | SFX built; voice and music waiting on Garv's picks |
| 9 | One consistent grade and look | `#grade` vignette and `#grain` over every scene; footage filtered `contrast(1.04) saturate(0.92)`; one palette and two fonts from DESIGN.md | built; seen |

## Still needed before the first full render
1. Real footage for shots 02 to 07 (STORYBOARD.md shot list), captured as full-page screenshots so the camera can pan.
2. Voice: Garv picks one of 3 samples; then record the full narration and re-time captions.
3. Music: Garv's OK to download one royalty-free track; then duck it under the voice (sidechain, about 12 dB) and extract `audio-data.js`.
4. Master to about -14 LUFS, true peak under -1 dBTP, and check with `ffmpeg -af loudnorm=print_format=json`.
5. Render only when free RAM is above about 4 GB and no other session is rendering.

## Iteration log
- **Iteration 1 (9 Dec):** lint clean. Stills found 4 bugs, all fixed: "v1.0" never appeared (two `from` tweens fought), several caption words stayed lit (callbacks do not fire on seek; now `tl.set`), captions overlapped the browser frames, and the gate card sat too low. Audio pulse also moved to seek-safe `tl.set`.
