"""Takes a reference video apart so that it can be studied frame by frame.   python ref.py reference.mp4 [--out ref]

  ref/sheet_00.jpg …   EVERY frame, 100 on a sheet, numbered. Open all of them: the rules of a style sit between two key frames
  ref/numbers.md       light, share of black, colours, motion second by second, the hits, and whether they sit on a musical grid"""
import argparse, os, shutil, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
def sheet(a):
    files, first, out, w = a; h = None; S = None
    for i, f in enumerate(files):
        im = Image.open(f).convert("RGB")
        if S is None: h = round(im.height * w / im.width); cols = 10 if im.width > im.height else 20; S = Image.new("RGB", (cols * w, -(-len(files) // cols) * h))
        im = im.resize((w, h), Image.LANCZOS); ImageDraw.Draw(im).text((3, 1), str(first + i), fill=(0, 255, 120)); S.paste(im, (i % cols * w, i // cols * h))
    S.save(out, quality=88); return out
def look(f):
    im = np.asarray(Image.open(f).convert("RGB").resize((320, 180)), np.float32) / 255; L = im @ np.array([.2126, .7152, .0722], np.float32); mx, mn = im.max(2), im.min(2); m = (mx - mn > .45 * mx) & (mx > .2); r, g, b = im[..., 0], im[..., 1], im[..., 2]; d = mx - mn + 1e-6; h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    return L.mean(), (mx < .06).mean(), float(np.median(h[m])) if m.sum() > 60 else -1, im[m].mean(0) if m.sum() > 60 else None, nd.zoom(L, .5, order=1)
if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf8"); a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); a.add_argument("file"); a.add_argument("--out", default="ref"); a = a.parse_args(); O = Path(a.out); (O / "f").mkdir(parents=True, exist_ok=True); FF = os.environ.get("FFMPEG", "ffmpeg")
    r = subprocess.run([os.environ.get("FFPROBE", "ffprobe"), "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate,width,height", "-of", "csv=p=0", a.file], capture_output=True, text=True).stdout.strip().split(","); fps = (lambda x: float(x[0]) / float(x[1]))(r[2].split("/")); subprocess.run([FF, "-v", "error", "-y", "-i", a.file, "-vf", "scale=480:-2", "-q:v", "3", str(O / "f/%05d.jpg")], check=True); F = sorted((O / "f").glob("*.jpg")); n = len(F)
    with ProcessPoolExecutor(min(8, os.cpu_count() or 4)) as ex:
        S = [ex.submit(sheet, (F[i:i + 100], i + 1, O / f"sheet_{i // 100:02d}.jpg", 188 if int(r[0]) > int(r[1]) else 94)) for i in range(0, n, 100)]; R = list(ex.map(look, F, chunksize=16)); [s.result() for s in S]
    L, K, H = (np.array([x[i] for x in R]) for i in range(3)); T = np.stack([x[4] for x in R]); D = np.r_[0, np.abs(np.diff(T, axis=0)).mean((1, 2))]; s = int(round(fps)); base = nd.median_filter(D, s); pk = [i for i in range(2, n - 2) if D[i] > max(.02, 2.2 * base[i]) and D[i] == D[max(0, i - 5):i + 6].max()]; t = np.array(pk) / fps; best = (0, 0)
    for bpm in range(70, 181):                                          # do the hits sit on a beat?
        q = 60 / bpm / 2; e = max(np.mean(np.abs(((t - o) / q + .5) % 1 - .5) * q < .035) for o in np.linspace(0, q, 9)[:-1]) if len(t) > 5 else 0; e -= min(1, .14 / q); best = max(best, (e, bpm))
    md = [f"# {Path(a.file).name}", "", f"{r[0]}x{r[1]}, {fps:.4g} fps, {n} frames, {n / fps:.2f} s", "", f"- light (mean 0–1): low {np.percentile(L, 10):.3f}, middle {np.median(L):.3f}, high {np.percentile(L, 90):.3f}", f"- near-black share of the frame: low {np.percentile(K, 10):.2f}, middle {np.median(K):.2f}, high {np.percentile(K, 90):.2f}", f"- frames with almost no change: {(D < .0012).sum()}", f"- strongest changes (hits, cuts, whips) at seconds: {', '.join(f'{x:.2f}' for x in t)}", f"- grid: {'about ' + str(best[1]) + ' beats a minute' if best[0] > .3 else 'no clear beat grid'}", "", "| second | light | black | hue | mean colour of the coloured part | motion |", "|---|---|---|---|---|---|"]
    for i in range(0, n, s): C = [R[j][3] for j in range(i, min(n, i + s)) if R[j][3] is not None]; c = (np.mean(C, 0) * 255).astype(int) if C else None; hh = H[i:i + s]; hh = hh[hh >= 0]; md.append(f"| {i // s} | {L[i:i + s].mean():.3f} | {K[i:i + s].mean():.2f} | {int(np.median(hh)) if len(hh) else '–'} | {'#%02x%02x%02x' % tuple(c) if c is not None else '–'} | {'█' * int(min(30, D[i:i + s].mean() * 250)) or '·'} |")
    (O / "numbers.md").write_text("\n".join(md) + "\n", encoding="utf8"); shutil.rmtree(O / "f"); print("\n".join(md[:10])); print(f"\n{len(S)} sheets in {O}/ (every frame) · {O}/numbers.md")
