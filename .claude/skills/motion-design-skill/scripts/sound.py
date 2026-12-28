"""Sound effects from the person's own library, placed by the film itself. Run inside the project folder.

  node engine/render.mjs events plan/events.json        first: the film writes down every hit, click, whip and wipe
  python sound.py scan "D:/My SFX" ["E:/more"]          finds fitting files for each kind → plan/sounds.json (look at it, change files or levels)
  python sound.py mix                                   events + sounds + audio/vo.wav → audio/mix.wav, audio/voice_only.wav, plan/sound.md
        [--voice audio/vo.wav] [--music song.mp3 --music-db -24] [--length seconds]
  extra sounds by hand: plan/cues.json  [{"t": 3.2, "file": "C:/…/door.wav", "db": -14, "align": "onset|peak|start|end", "len": 0.8}]

No library, no effects: then `mix` finishes the clean voice alone. This script never invents sounds, they sound cheap."""
import argparse, json, os, re, subprocess, sys, zlib
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt
SR = 48000
for s in (sys.stdout, sys.stderr): s.reconfigure(encoding="utf8")
FF = os.environ.get("FFMPEG", "ffmpeg")
def load(p, ch=2, sr=SR, limit=None, rate=1.0):
    r = subprocess.run([FF, "-v", "error", *(["-t", str(limit)] if limit else []), "-i", str(p), *(["-af", f"asetrate={int(SR * rate)},aresample={SR}"] if rate != 1 else []), "-ac", str(ch), "-ar", str(sr), "-f", "f32le", "-"], capture_output=True); return np.frombuffer(r.stdout, np.float32).reshape(-1, ch).astype(np.float64) if r.returncode == 0 else np.zeros((0, ch))
def save(p, x): from scipy.io import wavfile; wavfile.write(p, SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))

# kind: words in the file name (first = best), length of the audible part, level, how it sits on the event, how much is used, fade
K = {
    "tick": ("tick|select|tap|smartphone.*click|ui click|blip|pluck", (.02, .5), -22, "onset", .22, .1), "click": ("mouse click|button|click|switch", (.02, .5), -13, "onset", .22, .1),
    "hit": ("soft impact|low hit|drum hit|impact|hit|thud", (.1, 3), -14, "onset", 1.0, .5), "slam": ("sub bass|boom|sub drop|deep impact|cinematic impact|impact", (.4, 5), -10, "onset", 1.5, .9),
    "whoosh": ("fast whoosh|clean whoosh|whoosh|swoosh|swish|whish", (.15, 2), -17, "peak", 1.1, .2), "wipe": ("transition|flash|energy|whoosh", (.15, 2.5), -16, "peak", 1.1, .25), "riser": ("riser|reverse|build.?up|suck", (.4, 4), -16, "end", 1.2, .04),
    "type": ("typing|keyboard|type", (.4, 60), -24, "start", 1, .08), "pop": ("pop|bubble|plop|cork", (.02, .7), -15, "onset", .4, .15), "spot": ("spotlight|light switch|lever|switch on", (.1, 4), -12, "onset", 1.4, .5),
    "shatter": ("glass shatter|glass|shatter|crack", (.2, 4), -20, "onset", .8, .35), "metal": ("metallic hammer|metal|clang|trash|lid", (.1, 4), -16, "onset", .7, .35), "cards": ("cards|card|paper flip|page", (.05, 2), -21, "onset", .2, .08), "crumple": (r"crumpl\w*|crumbl\w*|paper", (.1, 6), -21, "onset", .3, .12),
    "ribbon": (r"rustl\w*|cloth|fabric|zip", (.05, 3), -20, "peak", .7, .2), "shine": (r"shine|sparkle|twinkle|glisten\w*|magic|chime", (.2, 5), -20, "onset", 1.3, .6), "rise": (r"stone|mechanic\w*|slide|rumble|low whoosh", (.2, 5), -16, "peak", 1.2, .4),
}
MANY = {"cards": 5, "crumple": 4}                                       # these events last a while: several short sounds

def measure(p):
    x = load(p, 1, limit=8)[:, 0]
    if len(x) < 480: return None
    n = 480; e = np.abs(x[:len(x) // n * n]).reshape(-1, n).max(1); m = e.max()
    if m < 1e-3: return None
    act = np.nonzero(e > .1 * m)[0]; return dict(onset=round(float(np.argmax(e > .3 * m) * .01), 2), peak=round(float(e.argmax() * .01), 2), end=round(float(act[-1] * .01 + .01), 2))
def scan(a):
    files = [p for d in a.folders for p in Path(d).rglob("*") if p.suffix.lower() in (".wav", ".mp3", ".ogg", ".flac", ".m4a", ".aif", ".aiff")]; print(f"{len(files)} sounds in {len(a.folders)} folders")
    if not files: sys.exit("no sound files there")
    cand = {}
    for k, (words, *_), in K.items():
        W = words.split("|"); R = []
        for p in files:
            n = re.sub(r"[_\-]+", " ", p.stem.lower()); s = next((len(W) - i for i, w in enumerate(W) if re.search(r"\b(?:" + w + r")(?:s|es|ing|ed)?\b", n)), 0)
            if s and not re.search(r"loop|music|ambien|song|beat|bpm|voice|vocal", n) or s and k == "type" and "loop" in n: R.append((s * 10 - len(n) * .05, str(p)))
        cand[k] = [p for _, p in sorted(R, reverse=True)[:12]]
    todo = sorted({p for L in cand.values() for p in L}); M = dict(zip(todo, ThreadPoolExecutor(8).map(measure, todo))); out = {}; print("\nkind       chosen (the film takes them in turn)")
    for k, L in cand.items():
        lo, hi = K[k][1]; good = [p for p in L if M[p] and lo <= M[p]["end"] - M[p]["onset"] + .02 <= hi and (K[k][3] != "onset" or M[p]["onset"] < .35)][:{"tick": 3, "whoosh": 4, "hit": 2, "cards": 3, "crumple": 2}.get(k, 1 if k in ("type", "riser", "spot") else 2)]
        if good: out[k] = dict(files=good, db=K[k][2], align=K[k][3], len=K[k][4], fade=K[k][5])
        print(f"{k:10s} " + (" · ".join(Path(p).stem[:44] for p in good) or "— nothing fits, this kind stays silent"))
    Path("plan/sounds.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf8"); print("\n→ plan/sounds.json. Names were matched and lengths measured; nobody has listened to them yet.")

def rms(x, w=800): return 20 * np.log10(np.sqrt(np.convolve(x ** 2, np.ones(w) / w, "same")) + 1e-6)
def loud(p):
    e = subprocess.run([FF, "-hide_banner", "-nostats", "-i", str(p), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True, encoding="utf8", errors="replace").stderr; e = e[e.rfind("Summary:"):]; return float(re.search(r"I:\s+(-?[\d.]+|-inf) LUFS", e)[1]), float(re.search(r"Peak:\s+(-?[\d.]+|-inf) dBFS", e)[1])
def finish(x, out, target=-14.0):
    save("audio/_tmp.wav", x / max(1, np.abs(x).max() / .98)); i, _ = loud("audio/_tmp.wav"); lim, g = .84, target - i
    for _ in range(4): subprocess.run([FF, "-v", "error", "-y", "-i", "audio/_tmp.wav", "-af", f"volume={g:.2f}dB,aresample=192000,alimiter=limit={lim}:attack=2:release=60:level=0,aresample={SR}", "-ar", str(SR), out], check=True); l, tp = loud(out); g += target - l; lim *= 10 ** (min(0, -1.2 - tp) / 20)
    os.remove("audio/_tmp.wav"); print(f"{out}: {l:.1f} LUFS, true peak {tp:.1f} dB")
def mix(a):
    vp = Path(a.voice); vo = load(vp, 1)[:, 0] if vp.exists() else None; ev = json.loads(Path("plan/events.json").read_text(encoding="utf8")) if Path("plan/events.json").exists() else []; SND = json.loads(Path("plan/sounds.json").read_text(encoding="utf8")) if Path("plan/sounds.json").exists() else {}; cues = []; turn = {}
    for e in sorted(ev, key=lambda e: e["t"]):
        k, s = e["kind"], SND.get(e["kind"])
        if not s: continue
        n = MANY.get(k, 1); L = e.get("len", s["len"])
        for q in range(n):
            i = turn[k] = turn.get(k, -1) + 1; t = e["t"] + (q / n * L if n > 1 else 0); seed = zlib.crc32(f"{k}{i}".encode()) / 2 ** 32; cues.append(dict(t=t, file=s["files"][i % len(s["files"])], db=s["db"] + 8 * np.log10(max(.3, e.get("power", 1))), align=s["align"], len=L if k == "type" else s["len"], fade=s["fade"], rate=1 if k in ("type", "riser") else .95 + .1 * seed, kind=k))
    # one frame, one leading sound: a tick under a slam only makes mud
    big = [c["t"] for c in cues if c["kind"] in ("slam", "hit", "click", "metal")]; cues = [c for c in cues if not (c["kind"] == "tick" and any(abs(c["t"] - b) < .07 for b in big))]
    if Path("plan/cues.json").exists(): cues += [dict(dict(align="onset", len=1, fade=.15, rate=1, kind="by hand", db=-16), **c) for c in json.loads(Path("plan/cues.json").read_text(encoding="utf8"))]
    if vo is None and not cues: sys.exit("nothing to mix: no voice and no effects")
    end = a.length or max([len(vo) / SR if vo is not None else 0] + [c["t"] + 1.5 for c in cues]); N = int(end * SR); fx = np.zeros((N, 2)); band = butter(4, [350, 4500], "band", fs=SR, output="sos"); V = None
    if vo is not None: vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]; V = rms(sosfilt(band, vo)); speech = V > V.max() - 30
    lib = {}; rows = []
    for c in sorted(cues, key=lambda c: c["t"]):
        key = (c["file"], round(c["rate"], 3)); x = lib.get(key)
        if x is None: x = lib[key] = load(c["file"], limit=max(8, c["len"] + 2), rate=c["rate"])
        if len(x) < 100: print("could not read", c["file"]); continue
        m = np.abs(x).max(1); pk = m.max(); on = int(np.argmax(m > .3 * pk)); top = int(m.argmax()); L = int(c["len"] * SR); at = int(c["t"] * SR)
        if c["align"] == "onset": x0, p0 = max(0, on - 96), at - 96 if on >= 96 else at - on
        elif c["align"] == "peak": x0 = max(0, top - int(L * .55)); p0 = at - (top - x0)
        elif c["align"] == "end": x0 = max(0, top - L); p0 = at - (top - x0); L = top - x0
        else: x0, p0 = on, at
        s = x[x0:x0 + L] / pk * 10 ** (c["db"] / 20); f = min(len(s), int(c["fade"] * SR)); s = s.copy(); s[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.5; i = min(len(s), 480 if c["align"] in ("peak", "start") else 24); s[:i] *= np.linspace(0, 1, i)[:, None]
        if p0 < 0: s = s[-p0:]; p0 = 0
        s = s[:max(0, N - p0)]
        if len(s) < 50: continue
        low = 0
        if V is not None:                                               # words win: an effect may come within 7 dB of a syllable, not closer
            sp = speech[p0:p0 + len(s)]
            if sp.any(): d = (V[p0:p0 + len(s)] - rms(sosfilt(band, s.mean(1))))[sp]; low = float(np.clip(7 - np.percentile(d, 10), 0, 14))
        fx[p0:p0 + len(s)] += s * 10 ** (-low / 20); rows.append(f"| {c['t']:.2f} | {c['kind']} | {Path(c['file']).stem} | {c['db'] - low:.0f} dB{f' (−{low:.0f} for the voice)' if low > .5 else ''} |")
    if vo is not None: k = np.convolve(speech.astype(float), np.ones(2400) / 2400, "same"); fx *= 10 ** (-3 * np.clip(k, 0, 1) / 20)[:, None]
    out = fx + (vo[:, None] if vo is not None else 0)
    if a.music:
        mu = load(a.music, limit=end); mu = np.pad(mu, ((0, max(0, N - len(mu))), (0, 0)))[:N]; mu *= 10 ** (a.music_db / 20) / (np.sqrt((mu ** 2).mean()) + 1e-9) * .9; f = int(1.2 * SR); mu[-f:] *= np.linspace(1, 0, f)[:, None]; g = np.convolve(speech.astype(float), np.ones(9600) / 9600, "same") if vo is not None else np.zeros(N); out = out + mu * 10 ** (-7 * np.clip(g, 0, 1) / 20)[:, None]
    finish(out, "audio/mix.wav"); Path("plan/sound.md").write_text("| time | kind | sound | level |\n|---|---|---|---|\n" + "\n".join(rows) + "\n", encoding="utf8"); print(f"{len(rows)} sounds, list in plan/sound.md")
    if vo is not None:
        finish(np.repeat(vo[:, None], 2, 1), "audio/voice_only.wav"); F = rms(sosfilt(band, fx.mean(1))); d = (V - F)[speech]; h = 480; bad = speech[::h] & ((V - F)[::h] < 3); spots = []; i = 0
        while i < len(bad):
            if bad[i]:
                j = i
                while j < len(bad) and bad[j:j + 6].any(): j += 1
                if j - i > 5: spots.append(f"{i * .01:.2f}–{j * .01:.2f}")
                i = j
            i += 1
        print(f"voice over effects in the range of speech: median {np.median(d):.0f} dB, weakest tenth {np.percentile(d, 10):.0f} dB; effects cover a syllable at: {', '.join(spots) or 'nowhere'}")
p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); s = p.add_subparsers(dest="cmd", required=True); q = s.add_parser("scan"); q.add_argument("folders", nargs="+"); q.set_defaults(run=scan); q = s.add_parser("mix"); q.add_argument("--voice", default="audio/vo.wav"); q.add_argument("--music"); q.add_argument("--music-db", type=float, default=-24); q.add_argument("--length", type=float); q.set_defaults(run=mix); a = p.parse_args(); a.run(a)
