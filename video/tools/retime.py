"""One-off re-time (10 Dec): fit each scene to its real Kokoro voice clip.
Updates index.html (scene table S, per-scene scale K, offsets t + N -> t + N * k, total length),
narration/script.json (voice starts), and tools/build-sfx.mjs (event times). Run once."""
import json, re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
order = ['hook','problem','title','setup','diff','plan','flow','board','clear','rovo','forge','end']
oldS = dict(hook=0, problem=6.6, title=23.6, setup=29.6, diff=43.6, plan=65.6, flow=85.6, board=103.6, clear=125.6, rovo=139.6, forge=165.6, end=179.6)
OLD_TOTAL = 192.0
newLen = dict(hook=7.0, problem=12.6, title=4.5, setup=10.5, diff=15.5, plan=14.2, flow=10.0, board=11.2, clear=7.5, rovo=12.2, forge=10.4, end=8.0)
oldLen = {s: (oldS[order[i+1]] if i+1 < len(order) else OLD_TOTAL) - oldS[s] for i, s in enumerate(order)}
K = {s: round(newLen[s] / oldLen[s], 4) for s in order}
newS, acc = {}, 0.0
for s in order: newS[s] = round(acc, 2); acc += newLen[s]
TOTAL = round(acc, 2)

def remap(T):
    x = [s for s in order if oldS[s] <= T][-1]
    return round(newS[x] + (T - oldS[x]) * K[x], 3)

# narration
durs = json.loads((root/'narration/durations.json').read_text())
beats = json.loads((root/'narration/script.json').read_text(encoding='utf-8'))
for b in beats:
    s = b['scene']; st = remap(b['start']); end = st + durs[s]
    nxt = newS[order[order.index(s)+1]] if s != 'end' else TOTAL
    assert end <= nxt - 0.4, (s, st, end, nxt)
    b['start'], b['end'] = round(st, 2), round(end, 2)
(root/'narration/script.json').write_text(json.dumps(beats, indent=1, ensure_ascii=False), encoding='utf-8')

# composition
p = root/'index.html'; h = p.read_text(encoding='utf-8')
h = re.sub(r'var S = \{[^}]*\};', 'var S = {\n    ' + ', '.join(f'{s}: {newS[s]}' for s in order) + '\n  };\n  // per scene time scale from the 10 Dec re-time (tools/retime.py)\n  var K = {\n    ' + ', '.join(f'{s}: {K[s]}' for s in order) + '\n  };\n  var k = 1;', h, count=1)
h = re.sub(r'(\n\s*(?:var )?t = S\.(\w+);)', lambda m: m.group(1) + f' k = K.{m.group(2)};', h)
h = re.sub(r'(?<![\w.])t \+ (\d+(?:\.\d+)?)(?![\d.]* \* k)', r't + \1 * k', h)
h = h.replace('var DUR = 192;', f'var DUR = {TOTAL};').replace('data-duration="192"', f'data-duration="{TOTAL}"')
p.write_text(h, encoding='utf-8')

# sound effects
q = root/'tools/build-sfx.mjs'; f = q.read_text(encoding='utf-8')
f = f.replace('const DUR = 192;', f'const DUR = {TOTAL};')
trans = [newS['problem']-0.5, newS['title']-0.7, newS['setup']-0.5, newS['diff']-0.5, newS['plan']-0.5, newS['flow']-0.7, newS['board']-0.5, newS['clear']-0.7, newS['rovo']-0.5, newS['forge']-0.7, newS['end']-0.8]
f = re.sub(r"\[6\.1, [^\]]*\]\.forEach\(\(t\) => add\('whoosh'", '[' + ', '.join(f'{t:.2f}' for t in trans) + "].forEach((t) => add('whoosh'", f)
def sub_add(m): return f"add('{m.group(1)}', {remap(float(m.group(2))):.2f}"
f = re.sub(r"add\('(hit|riser)', (\d+(?:\.\d+)?)", sub_add, f)
f = re.sub(r"\[(31\.6[^\]]*)\]\.forEach\(\(t\) => add\('click'", lambda m: '[' + ', '.join(f'{remap(float(x)):.2f}' for x in m.group(1).split(',')) + "].forEach((t) => add('click'", f)
q.write_text(f, encoding='utf-8')
print('total', TOTAL); print('S', newS); print('K', K)
