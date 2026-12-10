// Lays the generated SFX onto one 192 s track at the composition's event times.
import { execFileSync } from 'node:child_process';
const DUR = 123.6;
const ev = [];
const add = (file, t, vol = 1) => ev.push({ file, t, vol });
// whoosh on every shader transition (slightly before it starts)
[6.50, 18.90, 23.60, 34.10, 49.60, 63.60, 73.80, 84.80, 92.50, 104.50, 114.80].forEach((t) => add('whoosh', t - 0.15, 0.55));
// riser before each reveal, hit on the hook slam
add('hit', 1.72, 0.8);
add('riser', 18.41, 0.45);   // into the title
add('riser', 87.64, 0.45);  // into S01 cleared
add('riser', 108.62, 0.4);   // into "No data leaves Atlassian"
// UI clicks on callouts, cards and ticks
[25.60, 29.73, 40.52, 43.41, 56.92, 58.98, 75.32, 80.66, 98.63, 101.21, 87.21, 87.51, 87.80, 88.10].forEach((t) => add('click', t, 0.5));
const args = ['-v', 'error', '-y', '-f', 'lavfi', '-i', `anullsrc=r=48000:cl=stereo:d=${DUR}`];
ev.forEach((e) => args.push('-i', `audio/sfx/${e.file}.wav`));
const parts = ev.map((e, i) => `[${i + 1}]adelay=${Math.round(e.t * 1000)}|${Math.round(e.t * 1000)},volume=${e.vol}[e${i}]`);
const mix = `[0]${ev.map((_, i) => `[e${i}]`).join('')}amix=inputs=${ev.length + 1}:normalize=0:duration=first[out]`;
args.push('-filter_complex', parts.join(';') + ';' + mix, '-map', '[out]', '-t', String(DUR), 'audio/sfx-track.wav');
execFileSync('ffmpeg', args, { stdio: 'inherit' });
console.log(ev.length, 'sfx events');
