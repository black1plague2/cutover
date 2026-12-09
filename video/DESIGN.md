# Cutover video design

## Style Prompt
Clinical precision on a dark ink canvas. The look of a protocol document under a lab light: editorial serif headlines, crisp sans for UI, mono for version numbers. Motion is confident and exact, never bouncy, except when a site is cleared (one warm, satisfying overshoot). Amber means "running the wrong version"; green means "cleared". Real Jira and Confluence footage sits in a floating browser frame that the camera glides across.

## Colors
| Role | Hex |
|---|---|
| Canvas (ink navy) | #0D1520 |
| Surface (cards, browser chrome) | #16212F |
| Foreground text | #E9EFF5 |
| Muted text | #9FB0C3 |
| Accent: cleared green | #3DD68C |
| Status: blocked amber | #F2A93B |
| Marker highlight | #F2A93B at 35% |

One accent (green). Amber is semantic only (blocked, wrong version). No pure black or white.

## Typography
- Display and body: Montserrat 400 to 800 (built into the renderer)
- Numbers, versions, kickers: IBM Plex Mono 500, tabular-nums (built in)
- Preferred if Garv OKs a small font download (Google Fonts, OFL licence): Newsreader for headlines, IBM Plex Sans for body.

## Grade
One look on every scene: a warm-to-cool split (slight teal shadows, neutral highlights), 4% film grain overlay, a soft vignette. Footage gets the same `filter: contrast(1.04) saturate(0.92)` so screenshots match the canvas.

## What NOT to Do
- No neon, no cyan glow, no purple gradients.
- No full-screen linear gradients (banding); radial glows only.
- No equalizer bars or waveforms; music drives the background glow and the accent rule only.
- No exit animations before a transition (the shader is the exit).
- Never show real patient data; every screen says "fictional" once.
