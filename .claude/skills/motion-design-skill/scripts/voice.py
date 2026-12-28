"""From a raw recording to a clean voice with a time for every word. Run inside the project folder.

  python voice.py listen "raw.m4a" [--lang ar] [--hint "names and words that appear"]
        cleans the noise, finds every spoken piece, writes down what is said, marks what was said twice
        → audio/den.wav, plan/pieces.md (read it), plan/cut.json (edit it: keep, order, text, gap)
  python voice.py build            plan/cut.json → audio/vo.wav (starts after --lead .4 s of silence)
  python voice.py words [--lang ar]   audio/vo.wav + the texts of cut.json → plan/words.json, the clock of the film

Needs ffmpeg, numpy, scipy, faster-whisper. The first run downloads the speech model (large-v3 about 3 GB with a GPU, small about 0.5 GB without).
Whisper writes words down, it does not judge acting: listen to doubtful places yourself or ask the person."""
import argparse, difflib, json, os, re, subprocess, sys, unicodedata
from pathlib import Path
import numpy as np
SR = 48000
for s in (sys.stdout, sys.stderr): s.reconfigure(encoding="utf8")

def ff(*a): return subprocess.run([os.environ.get("FFMPEG", "ffmpeg"), "-hide_banner", "-v", "error", "-y", *map(str, a)], capture_output=True, check=True).stdout
def load(p, sr=SR): return np.frombuffer(ff("-i", p, "-ac", 1, "-ar", sr, "-f", "f32le", "-"), np.float32).astype(np.float64)
def save(p, x): from scipy.io import wavfile; wavfile.write(p, SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
def db(x, sr=SR, hop=.01):                                              # level every 10 ms
    n = int(hop * sr); m = len(x) // n; return 20 * np.log10(np.sqrt((x[:m * n].reshape(m, n) ** 2).mean(1)) + 1e-7)
def key(w): w = unicodedata.normalize("NFKD", w.lower()); w = re.sub(r"[\u064B-\u0652\u0640]", "", w); w = "".join(c for c in w if c.isalnum()); return re.sub("[أإآ]", "ا", w).replace("ى", "ي").replace("ة", "ه")
def keys(s): return [k for k in map(key, s.split()) if k]

# sentences the speech model invents when it hears a breath, a click or nothing
GHOST = [keys(g) for g in ("المترجم للقناة", "ترجمة نانسي قنقر", "اشتركوا في القناة", "شكرا للمشاهدة", "شكرا على المشاهدة", "Thank you", "Thanks for watching", "Thank you for watching", "Subtitles by the Amara.org community", "Please subscribe")]

def model(name=None):
    if os.name == "nt":                                                 # the CUDA libraries that PyTorch brought along
        import importlib.util as u; t = u.find_spec("torch")
        if t and (d := Path(t.origin).parent / "lib").exists(): os.add_dll_directory(str(d)); os.environ["PATH"] = f"{d}{os.pathsep}{os.environ['PATH']}"
    from faster_whisper import WhisperModel; import ctranslate2; gpu = ctranslate2.get_cuda_device_count() > 0; tries = [("cuda", "float16", name or "large-v3")] * gpu + [("cpu", "int8", name or "small")]
    for dev, ct, n in tries:
        for local in (True, False):
            try: m = WhisperModel(n, device=dev, compute_type=ct, local_files_only=local); list(m.transcribe(np.zeros(16000, np.float32), language="en")[0]); print(f"speech model: {n} on {dev}"); return m
            except Exception as e: err = e
    sys.exit(f"The speech model did not start: {err}")
def hear(m, x, lang, hint=None): S, _ = m.transcribe((x / max(1e-6, np.abs(x).max()) * .9).astype(np.float32), language=lang, beam_size=5, word_timestamps=True, condition_on_previous_text=False, initial_prompt=hint); return [dict(w=w.word.strip(), t=w.start, end=w.end, p=w.probability) for s in S for w in s.words]

def listen(a):
    Path("audio").mkdir(exist_ok=True); Path("plan").mkdir(exist_ok=True); ff("-i", a.file, "-vn", "-ac", 1, "-ar", SR, "audio/raw.wav"); raw = load("audio/raw.wav"); L = db(raw); floor = float(np.percentile(L[L > -110], 8)); nf = int(np.clip(floor + 4, -75, -25))
    ff("-i", "audio/raw.wav", "-af", f"highpass=f=75,afftdn=nr=14:nf={nf}:tn=1,equalizer=f=240:t=q:w=1.1:g=-2,equalizer=f=3600:t=q:w=1.2:g=2.2,treble=g=1.8:f=9500,deesser=i=0.25", "-ar", SR, "audio/den.wav")
    y = load("audio/den.wav"); L = db(y); pk = np.percentile(L, 99); on = L > max(pk - 32, np.percentile(L, 10) + 9); P = []; i = 0
    while i < len(on):
        if on[i]:
            j = i
            while j < len(on) and on[j:j + 24].any(): j += 1
            if j - i >= 9: P.append([i * .01, j * .01])
            i = j
        else: i += 1
    m = model(a.model); y16 = load("audio/den.wav", 16000); R = []; ALL = hear(m, y16, a.lang, a.hint)            # once in one go (knows the context), once piece by piece (misses nothing)
    for s, e in P:
        c = np.concatenate([np.zeros(4000), y16[int(max(0, s - .12) * 16000):int((e + .15) * 16000)], np.zeros(6000)]); W = hear(m, c, a.lang, a.hint); V = [w for w in ALL if s - .1 <= (w["t"] + w["end"]) / 2 <= e + .1]; mean = lambda Q: round(float(np.mean([w["p"] for w in Q])), 2) if Q else 0; txt = lambda Q: " ".join(w["w"] for w in Q); best, oth = (V, W) if V and (keys(txt(W)) in GHOST or mean(V) >= mean(W)) else (W, V); R.append(dict(zip(("in", "out"), (round(s, 2), round(e, 2))), text=txt(best), other=txt(oth) if keys(txt(oth)) != keys(txt(best)) else "", sure=mean(best), level=round(float(L[int(s * 100):int(e * 100)].max() - pk), 1)))
    # said again later? compare the words, in both directions
    for i, p in enumerate(R):
        A = keys(p["text"])
        for j in range(i + 1, len(R)):
            B = keys(R[j]["text"]); n = min(len(A), len(B)); same = sum(b.size for b in difflib.SequenceMatcher(None, A, B, autojunk=False).get_matching_blocks())
            if keys(p["text"]) not in GHOST and n >= 2 and (same / n >= .6 or difflib.SequenceMatcher(None, " ".join(A), " ".join(B)).ratio() > .68): p.setdefault("again", []).append(j); R[j].setdefault("first", i)
    cut = []; md = ["| # | from | to | sure | what is said | second hearing | note |", "|---|---|---|---|---|---|---|"]
    for i, p in enumerate(R):
        note = []; keep = True
        if not keys(p["text"]) or p["out"] - p["in"] < .14 or keys(p["text"]) in GHOST: keep = False; note.append("noise or breath" + (" (CHECK: longer than half a second)" if p["out"] - p["in"] > .55 else ""))
        elif p["sure"] < .45: note.append("CHECK: not sure what is said")
        if "again" in p: b = [k for k in p["again"] if len(keys(R[k]["text"])) >= len(keys(p["text"])) - 1]; note.append("said again in #" + ", #".join(map(str, p["again"]))); keep = keep and not b
        if "first" in p: note.append(f"a new take of #{p['first']}")
        gap = min(.22, max(.06, (R[i + 1]["in"] - p["out"]) * .35)) if i + 1 < len(R) else 0; cut.append(dict(id=i, keep=keep, **{"in": p["in"], "out": p["out"]}, gap=round(gap, 2), text=p["text"], note="; ".join(note))); md.append(f"| {i} | {p['in']:.2f} | {p['out']:.2f} | {p['sure']:.2f} | {p['text']} | {p['other']} | {'' if keep else '✗ '}{'; '.join(note)} |")
    Path("plan/cut.json").write_text("[\n" + ",\n".join(json.dumps(c, ensure_ascii=False) for c in cut) + "\n]\n", encoding="utf8"); Path("plan/pieces.md").write_text("\n".join(md) + "\n", encoding="utf8"); print("\n".join(md)); k = sum(c["out"] - c["in"] + c["gap"] for c in cut if c["keep"]); print(f"\nrecording {len(raw) / SR:.1f} s · noise {floor:.0f} dB · draft keeps {sum(c['keep'] for c in cut)} of {len(cut)} pieces, about {k:.1f} s\nNow edit plan/cut.json: correct the texts, choose the better take, split a piece by copying its line with other times.")

def level(x): r = 10 ** (db(x, hop=.02) / 20); r = r[r > r.max() * .12]; return 20 * np.log10(np.sqrt((r ** 2).mean()) + 1e-9)
def compress(x, thr=-19, ratio=2.6, att=.006, rel=.11):
    n = SR // 1000; k = len(x) // n + 1; pkv = np.abs(np.pad(x, (0, k * n - len(x)))).reshape(k, n).max(1); a, b = np.exp(-.001 / att), np.exp(-.001 / rel); e = 0; E = np.empty(k)
    for i, v in enumerate(pkv): e = (a * e + (1 - a) * v) if v > e else (b * e + (1 - b) * v); E[i] = e
    L = 20 * np.log10(E + 1e-6) - 1; g = np.where(L > thr, (thr - L) * (1 - 1 / ratio), 0); return x * 10 ** (np.interp(np.arange(len(x)) / n, np.arange(k), g) / 20)
def build(a):
    y = load("audio/den.wav"); C = [c for c in json.loads(Path("plan/cut.json").read_text(encoding="utf8")) if c.get("keep", True)]; out = [np.zeros(int(a.lead * SR))]; T = []; t = a.lead
    for i, c in enumerate(C):
        s = y[int(max(0, c["in"] - .05) * SR):int((c["out"] + .08) * SR)]; L = db(s); on = L > L.max() - 33; good = [k for k in range(len(on)) if on[k:k + 5].sum() >= 4]; last = [k for k in range(len(on)) if on[max(0, k - 4):k + 1].sum() >= 4]
        if not good or not last: print(f"piece {c.get('id', i)} is empty, left out"); continue
        s = s[max(0, int((good[0] * .01 - .03) * SR)):int((last[-1] * .01 + .075) * SR)].copy(); L = db(s); q = L < L.max() - 36; k = 0; holes = []
        while k < len(q):                                               # silence hidden inside the piece
            if q[k]:
                j = k
                while j < len(q) and q[j]: j += 1
                if (j - k) * .01 > a.hole and k > 5 and j < len(q) - 8: holes.append((k * .01 + .06, j * .01 - .05))
                k = j
            else: k += 1
        for h0, h1 in reversed(holes): A, B, f = int(h0 * SR), int(h1 * SR), int(.01 * SR); r = np.linspace(0, 1, f); s = np.concatenate([s[:A - f], s[A - f:A] * (1 - r) + s[B - f:B] * r, s[B:]])
        s *= 10 ** ((-20 - level(s)) / 20); s = compress(s); s *= 10 ** ((-20 - level(s)) / 20); f, g = int(.012 * SR), int(.04 * SR); s[:f] *= np.linspace(0, 1, f); s[-g:] *= np.cos(np.linspace(0, np.pi / 2, g)) ** 2
        gap = float(c.get("gap", .12)) if i < len(C) - 1 else 0; T.append(dict(id=c.get("id", i), t=round(t + .03, 3), end=round(t + len(s) / SR - .05, 3), text=c["text"])); out += [s, np.zeros(int(gap * SR))]; t += len(s) / SR + int(gap * SR) / SR
    x = np.concatenate(out + [np.zeros(int(.1 * SR))]); x *= min(1, .89 / np.abs(x).max()); save("audio/vo.wav", x); Path("plan/vo_pieces.json").write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding="utf8"); L = db(x); q = L < L.max() - 34; run = 0; pauses = []
    for i, v in enumerate(q):
        if v: run += 1
        else:
            if run * .01 > .3 and i * .01 > a.lead + .1: pauses.append((round(i * .01 - run * .01, 2), round(run * .01, 2)))
            run = 0
    print(f"audio/vo.wav {len(x) / SR:.2f} s, {len(T)} pieces, peak {20 * np.log10(np.abs(x).max()):.1f} dB\npauses over .3 s: {pauses or 'none'}")

def words(a):
    T = json.loads(Path("plan/vo_pieces.json").read_text(encoding="utf8")); x = load("audio/vo.wav"); L = db(x, hop=.005); top = L.max(); m = model(a.model); W = hear(m, load("audio/vo.wav", 16000), a.lang, a.hint); out = []; doubt = []
    for pi, p in enumerate(T):
        S = p["text"].split(); H = [w for w in W if p["t"] - .12 <= (w["t"] + w["end"]) / 2 <= p["end"] + .12]; at = [None] * len(S); A, B = [key(s) for s in S], [key(h["w"]) for h in H]
        # best pairing of written and heard words, in order; near spellings count
        n, k = len(A), len(B); D = np.zeros((n + 1, k + 1)); sim = lambda u, v: difflib.SequenceMatcher(None, u, v).ratio()
        for i in range(1, n + 1):
            for j in range(1, k + 1): D[i, j] = max(D[i - 1, j], D[i, j - 1], D[i - 1, j - 1] + max(0, sim(A[i - 1], B[j - 1]) - .34))
        i, j = n, k
        while i and j:
            if D[i, j] == D[i - 1, j]: i -= 1
            elif D[i, j] == D[i, j - 1]: j -= 1
            else: at[i - 1] = H[j - 1]; i -= 1; j -= 1
        st = [h["t"] if h else None for h in at]; en = [h["end"] if h else None for h in at]; st[0] = p["t"]                             # a piece starts where its sound starts: the ear hears that, not the model's guess
        i = 1
        while i < n:                                                    # words the model did not give: spread by length between their neighbours
            if st[i] is None:
                j = i
                while j < n and st[j] is None: j += 1
                a0, b0 = st[i - 1], st[j] if j < n else p["end"]; ln = [len(A[q]) + 1 for q in range(i - 1, j)]; c = np.cumsum(ln) / sum(ln)
                for q in range(i, j): st[q] = a0 + (b0 - a0) * float(c[q - i])
                i = j
            else: i += 1
        for i in range(1, n):                                           # move to the rise of the sound when there is a clear dip next to it
            c = int(st[i] / .005); lo, hi = max(0, c - 14), min(len(L), c + 16); w = L[lo:hi]
            if len(w) < 6: continue
            d = int(w.argmin()); after = w[d:]; r = np.nonzero(after > w[d] + 7)[0]
            if len(r) and w[:d + 1].max() - w[d] > 7: st[i] = (lo + d + int(r[0])) * .005
            st[i] = max(st[i], st[i - 1] + .04)
        for i, s in enumerate(S):
            e = min(en[i] or 9e9, st[i + 1] if i + 1 < n else p["end"]); e = max(e, st[i] + .05); pr = at[i]["p"] if at[i] else 0; out.append(dict(w=s, t=round(float(st[i]), 3), end=round(float(e), 3), p=round(float(pr), 2), piece=pi))
            if pr < .5: doubt.append(f'{st[i]:.2f} "{s}"' + (f' (heard: {at[i]["w"]})' if at[i] else " (not found by the model, time is estimated)"))
    Path("plan/words.json").write_text("[\n" + ",\n".join(json.dumps(w, ensure_ascii=False) for w in out) + "\n]\n", encoding="utf8"); prev = -1; lines = []
    for w in out:
        if w["piece"] != prev: lines.append(""); prev = w["piece"]
        lines[-1] += f'{w["t"]:.2f} {w["w"]}  '
    print("\n".join(lines)); print(f"\n{len(out)} words → plan/words.json"); print("look at these before they go on screen:\n  " + "\n  ".join(doubt) if doubt else "every word was found")

p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); s = p.add_subparsers(dest="cmd", required=True)
for n, f in (("listen", listen), ("build", build), ("words", words)):
    q = s.add_parser(n); q.set_defaults(run=f)
    if n == "listen": q.add_argument("file")
    if n != "build": q.add_argument("--lang", default="ar"); q.add_argument("--hint"); q.add_argument("--model")
    else: q.add_argument("--lead", type=float, default=.4); q.add_argument("--hole", type=float, default=.17, help="longest silence allowed inside a piece")
a = p.parse_args(); a.run(a)
