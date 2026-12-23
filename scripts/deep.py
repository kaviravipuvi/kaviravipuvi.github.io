"""Builds the deeper parts of a lesson from scripts/deep/*.txt. Runs every check, Python example and plot."""
import sys, re, json, os, subprocess, hashlib
CACHE = '.cache/deep/'; os.makedirs(CACHE, exist_ok=True)
PRE = '''import numpy as np, matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
G, O, R, B, P, M, K = "#1b5f41", "#c98f12", "#c0482e", "#2456a6", "#6a3fa0", "#a3a9a1", "#17191a"
plt.rcParams.update({"font.size": 10, "axes.spines.top": False, "axes.spines.right": False, "axes.edgecolor": M, "xtick.color": "#666c70", "ytick.color": "#666c70", "axes.titlesize": 11, "axes.titlelocation": "left", "figure.facecolor": "#fafaf8", "axes.facecolor": "#fafaf8", "legend.frameon": False, "lines.linewidth": 2})
rng = np.random.default_rng(0)
def panels(n=2, h=2.9, w=8.6): return plt.subplots(1, n, figsize=(w, h), constrained_layout=True)
'''
bad = 0
def run(code, id, kind):
    global bad
    h = CACHE + hashlib.md5((kind + code).encode()).hexdigest()
    if not os.path.exists(h):
        r = subprocess.run([sys.executable, '-W', 'ignore', '-c', code], capture_output=True, text=True, timeout=500)
        if r.returncode: bad += 1; print('FAIL', id, kind, '|', '\n'.join(r.stderr.strip().split('\n')[-4:])); return 'FAILED'
        open(h, 'w').write(r.stdout.rstrip())
        if kind == 'python': print('   ', id, '->', r.stdout.strip().replace('\n', ' / ')[:330])
    return open(h).read()
n = 0
for f in sys.argv[1:]:
    for block in re.split(r'^@@ ', open(f).read(), flags=re.M)[1:]:
        id, rest = block.split('\n', 1); id = id.strip(); d = {}; cur = None; code = None
        if not os.path.exists(f'src/content/topics/{id}.mdx'): print('NO LESSON', id); bad += 1
        for ln in rest.split('\n'):
            if ln.startswith('```'):
                if code is None: code = []
                else:
                    c = '\n'.join(code); code = None
                    if cur == 'C': run('import numpy as np\nfrom math import *\nfrom scipy import stats\nnear = lambda a, b, e=0.006: (_ for _ in ()).throw(AssertionError(f"{a} is not {b}")) if abs(a - b) > e * max(1, abs(b)) else True\n' + c, id, 'check')
                    elif cur == 'V': run(PRE + c + f'\nplt.savefig("public/plots/{id}.webp", dpi=170)', id, 'plot'); assert os.path.exists(f'public/plots/{id}.webp') or bad
                    else: d['work'] = {'code': c, 'out': run(c, id, 'python')}
                continue
            if code is not None: code.append(ln); continue
            m = re.match(r'([WHDXNIPVC])(?: (.*))?$', ln)
            if m:
                cur = m[1]; t = m[2] or ''
                if cur == 'W': d['problem'] = t
                elif cur in 'HD': d[{'H': 'hand', 'D': 'derive'}[cur]] = {'title': t, 'rows': []}
                elif cur == 'X': d['breaks'] = []
                elif cur == 'N': d['beliefs'] = []
                elif cur == 'I': d['say'] = {'text': t, 'more': []}
                elif cur == 'V': d['plot'] = t
                continue
            if not ln.strip() and cur not in ('W', 'I'): continue
            if ln.startswith('- '):
                row = [x.strip() for x in ln[2:].split('||')]
                want = {'H': 3, 'D': 2, 'X': 3, 'N': 2, 'I': 2}[cur]
                if len(row) != want: print('ROW', id, cur, ln[:80]); bad += 1
                {'H': lambda: d['hand']['rows'], 'D': lambda: d['derive']['rows'], 'X': lambda: d['breaks'], 'N': lambda: d['beliefs'], 'I': lambda: d['say']['more']}[cur]().append(row)
            elif cur == 'W': d['problem'] += '\n' + ln
            elif cur == 'I': d['say']['text'] += '\n' + ln
            elif ln.strip(): print('LINE', id, cur, ln[:80]); bad += 1
        for k in ('problem', 'hand', 'derive', 'breaks', 'beliefs', 'say'):
            if k not in d: print('MISSING', id, k); bad += 1
        json.dump(d, open(f'src/data/deep/{id}.json', 'w'), ensure_ascii=False, indent=0); n += 1
print(n, 'lessons,', bad, 'problems')
