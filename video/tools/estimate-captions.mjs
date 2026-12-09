// Spreads each beat's words across its window (weighted by length) until the real
// voiceover exists; then replace with tools/captions-from-transcript.mjs output.
import { readFileSync, writeFileSync } from 'node:fs';
const beats = JSON.parse(readFileSync(new URL('../narration/script.json', import.meta.url)));
const out = [];
for (const b of beats) {
  const ws = b.text.split(/\s+/).filter(Boolean);
  const weight = ws.map((w) => 1 + w.length / 6 + (/[.,:!?]$/.test(w) ? 0.8 : 0));
  const total = weight.reduce((a, c) => a + c, 0);
  let t = b.start;
  ws.forEach((w, i) => {
    const d = ((b.end - b.start) * weight[i]) / total;
    out.push({ text: w, start: +t.toFixed(3), end: +(t + d * 0.9).toFixed(3) });
    t += d;
  });
}
writeFileSync(new URL('../captions.js', import.meta.url), '// ESTIMATED timings (no voiceover yet)\nwindow.CAPTIONS = ' + JSON.stringify(out) + ';\n');
console.log(out.length, 'words');
