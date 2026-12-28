"""Looks at a finished video file the way a careful editor would.   python check.py renders/v1.mp4 [--lang ar] [--no-listen]

  file        size, frame rate, length, codec, loudness, true peak
  picture     black or frozen stretches, a sheet of the whole film → cache/final_sheet.jpg (open it and look)
  sound       writes down what is said in the finished mix and compares it with plan/words.json: a word that got lost under an effect shows up here"""
import argparse, difflib, json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
for s in (sys.stdout, sys.stderr): s.reconfigure(encoding="utf8")
FF = os.environ.get("FFMPEG", "ffmpeg"); a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); a.add_argument("file"); a.add_argument("--lang", default="ar"); a.add_argument("--no-listen", action="store_true"); a = a.parse_args(); f = a.file
def run(*x): return subprocess.run([FF, "-hide_banner", "-nostats", *map(str, x)], capture_output=True, text=True, encoding="utf8", errors="replace").stderr
p = json.loads(subprocess.run([os.environ.get("FFPROBE", "ffprobe"), "-v", "error", "-show_streams", "-show_format", "-of", "json", f], capture_output=True, text=True, encoding="utf8").stdout); v = next(s for s in p["streams"] if s["codec_type"] == "video"); au = next((s for s in p["streams"] if s["codec_type"] == "audio"), None); n = float(p["format"]["duration"])
Path("cache").mkdir(exist_ok=True); step = max(.5, n / 96)
jobs = dict(sheet=("-v", "error", "-y", "-i", f, "-vf", f"fps=1/{step},scale=320:-2,tile=8x{-(-int(n / step + 1) // 8)}:padding=3:color=0x303030", "-frames:v", 1, "-update", 1, "-q:v", 3, "cache/final_sheet.jpg"), pic=("-i", f, "-vf", "blackdetect=d=0.25:pix_th=0.03:pic_th=0.995,freezedetect=n=0.0004:d=0.5", "-an", "-f", "null", "-"))
if au: jobs["snd"] = ("-i", f, "-vn", "-af", "ebur128=peak=true,silencedetect=n=-45dB:d=0.7", "-f", "null", "-")
with ThreadPoolExecutor(3) as ex: R = dict(zip(jobs, ex.map(lambda j: run(*j), jobs.values())))
print(f'{f}\n  {v["width"]}x{v["height"]}, {v["r_frame_rate"]} fps, {n:.2f} s, {v["codec_name"]} {v.get("pix_fmt")}, {int(p["format"]["size"]) / 1e6:.0f} MB' + (f', sound {au["codec_name"]} {au["sample_rate"]} Hz' if au else ", NO SOUND"))
if au: s = R["snd"][R["snd"].rfind("Summary:"):]; print(f'  loudness {re.search(r"I:\s+(\S+)", s)[1]} LUFS (goal −14), true peak {re.search(r"Peak:\s+(\S+)", s)[1]} dB (goal under −1); silences over .7 s: {", ".join(re.findall(r"silence_start: ([\d.]+)", R["snd"])) or "none"}')
print(f'  black: {", ".join(re.findall(r"black_start:([\d.]+)", R["pic"])) or "none"} · frozen: {", ".join(re.findall(r"freeze_start: ([\d.]+)", R["pic"])) or "none"}\n  sheet: cache/final_sheet.jpg, one picture every {step:.2f} s')
if au and not a.no_listen and Path("plan/words.json").exists():
    argv, sys.argv = sys.argv, ["voice.py", "--help"]; src = Path(__file__).with_name("voice.py").read_text(encoding="utf8").split("p = argparse.ArgumentParser")[0]; ns = {"__name__": "voice"}; exec(compile(src, "voice.py", "exec"), ns); W = json.loads(Path("plan/words.json").read_text(encoding="utf8")); H = ns["hear"](ns["model"](), ns["load"](f, 16000), a.lang); A, B = [ns["key"](w["w"]) for w in W], [ns["key"](h["w"]) for h in H]; near = lambda i: max((difflib.SequenceMatcher(None, A[i], b).ratio() for b, h in zip(B, H) if abs(h["t"] - W[i]["t"]) < .9), default=0); lost = [W[i] for i in range(len(W)) if near(i) < .55]
    print(f'  heard in the finished mix: {len(W) - len(lost)} of {len(W)} words' + (". Listen to: " + ", ".join(f'{w["t"]:.1f} s «{w["w"]}»' for w in lost) if lost else ""))
