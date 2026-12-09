// Lays the generated SFX onto one 192 s track at the composition's event times.
import { execFileSync } from 'node:child_process';
const DUR = 192;
const ev = [];
const add = (file, t, vol = 1) => ev.push({ file, t, vol });
// whoosh on every shader transition (slightly before it starts)
[6.1, 22.9, 29.1, 43.1, 65.1, 84.9, 103.1, 124.9, 139.1, 164.9, 178.7].forEach((t) => add('whoosh', t - 0.15, 0.55));
// riser before each reveal, hit on the hook slam
add('hit', 1.62, 0.8);
add('riser', 22.0, 0.45);   // into the title
add('riser', 129.6, 0.45);  // into S01 cleared
add('riser', 170.2, 0.4);   // into "No data leaves Atlassian"
// UI clicks on callouts, cards and ticks
[31.6, 37.1, 52.0, 56.1, 75.2, 78.1, 105.6, 116.1, 151.6, 157.1, 128.8, 129.35, 129.9, 130.45].forEach((t) => add('click', t, 0.5));
const args = ['-v', 'error', '-y', '-f', 'lavfi', '-i', `anullsrc=r=48000:cl=stereo:d=${DUR}`];
ev.forEach((e) => args.push('-i', `audio/sfx/${e.file}.wav`));
const parts = ev.map((e, i) => `[${i + 1}]adelay=${Math.round(e.t * 1000)}|${Math.round(e.t * 1000)},volume=${e.vol}[e${i}]`);
const mix = `[0]${ev.map((_, i) => `[e${i}]`).join('')}amix=inputs=${ev.length + 1}:normalize=0:duration=first[out]`;
args.push('-filter_complex', parts.join(';') + ';' + mix, '-map', '[out]', '-t', String(DUR), 'audio/sfx-track.wav');
execFileSync('ffmpeg', args, { stdio: 'inherit' });
console.log(ev.length, 'sfx events');
