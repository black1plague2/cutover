"""Place each scene's Kokoro clip (audio/vo/NN-scene.wav) at its script start and write
audio/narration.wav (full length) plus narration/durations.json for the caption timer."""
import json, subprocess, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
beats = json.loads((root / 'narration/script.json').read_text(encoding='utf-8'))
total = 123.6
durs, inputs, parts = {}, [], []
for i, b in enumerate(beats):
    wav = root / f"audio/vo/{i:02d}-{b['scene']}.wav"
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(wav)]).decode().strip())
    durs[b['scene']] = round(d, 3)
    inputs += ['-i', str(wav)]
    ms = int(b['start'] * 1000)
    parts.append(f"[{i}:a]aresample=44100,aformat=channel_layouts=stereo,adelay={ms}|{ms}[a{i}]")
mix = ';'.join(parts) + ';' + ''.join(f'[a{i}]' for i in range(len(beats))) + f"amix=inputs={len(beats)}:normalize=0,apad=whole_dur={total},loudnorm=I=-16:TP=-2:LRA=7[out]"
subprocess.check_call(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', mix, '-map', '[out]', '-t', str(total), '-ar', '44100', str(root / 'audio/narration.wav')])
(root / 'narration/durations.json').write_text(json.dumps(durs, indent=1), encoding='utf-8')
print('narration.wav written;', round(sum(durs.values()), 1), 's of speech')
