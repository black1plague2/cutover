"""Music bed: loop the Pixabay track once with a 4 s crossfade to cover the full video,
duck it under audio/narration.wav, fade in and out, write audio/music-ducked.wav."""
import subprocess, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
src = next((root / 'audio/music').glob('*.mp3'))
total = 123.6
f = ("[0:a]aresample=44100,aformat=channel_layouts=stereo[m0];"
     "[1:a]aresample=44100,aformat=channel_layouts=stereo,atrim=start=20[m1];"
     "[m0][m1]acrossfade=d=4:c1=tri:c2=tri,atrim=0:" + str(total) + ",volume=0.13,afade=t=in:d=1.5,afade=t=out:st=" + str(total - 4) + ":d=4[mu];"
     "[2:a]aresample=44100,aformat=channel_layouts=stereo[vo];"
     "[mu][vo]sidechaincompress=threshold=0.025:ratio=8:attack=25:release=450:makeup=1[out]")
subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', str(src), '-i', str(src), '-i', str(root / 'audio/narration.wav'),
                       '-filter_complex', f, '-map', '[out]', '-t', str(total), '-ar', '44100', str(root / 'audio/music-ducked.wav')])
print('music-ducked.wav written')
