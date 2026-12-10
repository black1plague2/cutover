// Spreads each beat's words across the real length of its voice clip (narration/durations.json,
// written by tools/build-narration.py), weighted by word length and punctuation pauses.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
const beats = JSON.parse(readFileSync(new URL('../narration/script.json', import.meta.url)));
const durUrl = new URL('../narration/durations.json', import.meta.url);
const durs = existsSync(durUrl) ? JSON.parse(readFileSync(durUrl)) : {};
const out = [];
for (const b of beats) {
  const ws = b.text.split(/\s+/).filter(Boolean);
  const weight = ws.map((w) => 1 + w.length / 6 + (/[.,:!?]$/.test(w) ? 0.8 : 0));
  const total = weight.reduce((a, c) => a + c, 0);
  let t = b.start;
  ws.forEach((w, i) => {
    const span = durs[b.scene] ? durs[b.scene] - 0.15 : b.end - b.start;
    const d = (span * weight[i]) / total;
    out.push({ text: w, start: +t.toFixed(3), end: +(t + d * 0.9).toFixed(3) });
    t += d;
  });
}
writeFileSync(new URL('../captions.js', import.meta.url), (Object.keys(durs).length ? '// Timed to the Kokoro clip lengths\n' : '// ESTIMATED timings (no voiceover yet)\n') + 'window.CAPTIONS = ' + JSON.stringify(out) + ';\n');
console.log(out.length, 'words');
