"""Renders the narrated cheat-sheet walkthrough video.

Inputs : shots.json, assets/side{1,2}.png + assets/rects.json (capture.cjs), audio/*.wav + audio/timings.json (tts.py)
Outputs: out/STAT251_Exam3_Cheat_Sheet_Walkthrough.mp4 (1920x1080, 30 fps, AAC), out/*.srt, out/*.vtt
Layout : left 1600x960 camera on the sheet (target section highlighted, the rest dimmed),
         right panel with a mini-map of the side, the section name and "use it for" cue,
         bottom strip with captions timed from the narration's word timestamps.
Run    : /opt/tts/venv/bin/python cheatsheet/exam3/walkthrough/render.py
"""
import json, math, os, shutil, subprocess
import numpy as np
import soundfile as sf
from PIL import Image, ImageDraw, ImageFont

DIR = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(DIR, "out")
WORK = os.path.join(DIR, ".work")
FPS, W, H = 30, 1920, 1080
VW, VH = 1600, 960                     # camera viewport
ASPECT = VW / VH
LEAD, MOVE, GAP, TAIL, CUTPAUSE = 0.75, 0.85, 0.3, 0.5, 0.55
SR = 24000
FONT = "/usr/share/fonts/opentype/inter/Inter-{}.otf"
f_cap = ImageFont.truetype(FONT.format("SemiBold"), 36)
f_label = ImageFont.truetype(FONT.format("ExtraBold"), 30)
f_small = ImageFont.truetype(FONT.format("Bold"), 17)
f_use = ImageFont.truetype(FONT.format("SemiBold"), 25)
f_badge = ImageFont.truetype(FONT.format("ExtraBold"), 24)
BG, PANEL, CAPBG = (13, 17, 23), (22, 27, 34), (10, 13, 18)
AMBER = (245, 166, 35)

shots = json.load(open(os.path.join(DIR, "shots.json")))
meta = json.load(open(os.path.join(DIR, "assets", "rects.json")))
timings = json.load(open(os.path.join(DIR, "audio", "timings.json")))
DSF, PW, PH = meta["dsf"], meta["page"]["w"], meta["page"]["h"]
sides = {i: Image.open(os.path.join(DIR, "assets", f"side{i}.png")).convert("RGB") for i in (1, 2)}
THUMB_W = 260
THUMB_H = round(THUMB_W * PH / PW)
thumbs = {i: im.resize((THUMB_W, THUMB_H), Image.LANCZOS) for i, im in sides.items()}


def fr(t):
    return int(round(t * FPS))


def union(rs):
    x0 = min(r["x"] for r in rs); y0 = min(r["y"] for r in rs)
    x1 = max(r["x"] + r["w"] for r in rs); y1 = max(r["y"] + r["h"] for r in rs)
    return x0, y0, x1, y1


def fit(rs):
    """Camera (cx, cy, w) in CSS px showing the rects with padding, at the viewport aspect."""
    x0, y0, x1, y1 = union(rs)
    pad = 14
    w = max(x1 - x0 + 2 * pad, (y1 - y0 + 2 * pad) * ASPECT, 330)
    h = w / ASPECT
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    cx = PW / 2 if w >= PW else min(max(cx, w / 2), PW - w / 2)
    cy = PH / 2 if h >= PH else min(max(cy, h / 2), PH - h / 2)
    return cx, cy, w


def ease(u):
    return 4 * u ** 3 if u < 0.5 else 1 - (-2 * u + 2) ** 3 / 2


def lerp_cam(a, b, u):
    e = ease(u)
    return (a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, math.exp(math.log(a[2]) + (math.log(b[2]) - math.log(a[2])) * e))


dim_cache = {}


def dimmed(side, rs, whole):
    key = (side, tuple((r["x"], r["y"], r["w"], r["h"]) for r in rs), whole)
    if key in dim_cache:
        return dim_cache[key]
    page = sides[side]
    if whole:
        im = page
    else:
        im = Image.blend(page, Image.new("RGB", page.size, (20, 24, 30)), 0.5)
        d = ImageDraw.Draw(im)
        for r in rs:
            box = [round((r["x"] - 3) * DSF), round((r["y"] - 3) * DSF), round((r["x"] + r["w"] + 3) * DSF), round((r["y"] + r["h"] + 3) * DSF)]
            im.paste(page.crop(box), box[:2])
        for r in rs:
            box = [round((r["x"] - 4) * DSF), round((r["y"] - 4) * DSF), round((r["x"] + r["w"] + 4) * DSF), round((r["y"] + r["h"] + 4) * DSF)]
            d.rounded_rectangle(box, radius=4 * DSF, outline=AMBER, width=2 * DSF)
    dim_cache[key] = im
    return im


def wrap(text, font, width):
    lines, cur = [], ""
    for wd in text.split():
        t = (cur + " " + wd).strip()
        if font.getlength(t) <= width:
            cur = t
        else:
            lines.append(cur); cur = wd
    if cur:
        lines.append(cur)
    return lines


def draw_frame(cam, side, rs, whole, shot, caption, idx):
    cx, cy, w = cam
    h = w / ASPECT
    src = dimmed(side, rs, whole)
    box = (round((cx - w / 2) * DSF), round((cy - h / 2) * DSF), round((cx + w / 2) * DSF), round((cy + h / 2) * DSF))
    view = src.crop(box).resize((VW, VH), Image.LANCZOS, reducing_gap=2.5)
    fr_ = Image.new("RGB", (W, H), BG)
    fr_.paste(view, (0, 0))
    d = ImageDraw.Draw(fr_)
    # side panel
    d.rectangle([VW, 0, W, VH], fill=PANEL)
    px = VW + 30
    d.rounded_rectangle([px, 26, px + 112, 62], radius=6, fill=(240, 242, 245))
    d.text((px + 56, 44), f"SIDE {side}", font=f_badge, fill=(13, 17, 23), anchor="mm")
    d.text((W - 30, 44), f"{idx + 1} / {len(shots)}", font=f_small, fill=(140, 150, 160), anchor="rm")
    ty = 84
    fr_.paste(thumbs[side], (px, ty))
    td = ImageDraw.Draw(fr_)
    s = THUMB_W / PW
    if not whole:
        for r in rs:
            td.rectangle([px + r["x"] * s, ty + r["y"] * s, px + (r["x"] + r["w"]) * s, ty + (r["y"] + r["h"]) * s], fill=None, outline=AMBER, width=2)
    vx0, vy0 = max(0, cx - w / 2), max(0, cy - h / 2)
    vx1, vy1 = min(PW, cx + w / 2), min(PH, cy + h / 2)
    td.rectangle([px + vx0 * s, ty + vy0 * s, px + vx1 * s, ty + vy1 * s], outline=(230, 57, 70), width=3)
    y = ty + THUMB_H + 26
    for ln in wrap(shot["label"], f_label, W - px - 26):
        d.text((px, y), ln, font=f_label, fill=(255, 255, 255)); y += 38
    y += 10
    d.text((px, y), "USE IT FOR", font=f_small, fill=(140, 150, 160)); y += 28
    for ln in wrap(shot["use"], f_use, W - px - 26):
        d.text((px, y), ln, font=f_use, fill=(255, 212, 121)); y += 32
    d.text((px, VH - 34), "STAT 251 · Exam 3 cheat-sheet tour", font=f_small, fill=(110, 118, 128))
    # captions
    d.rectangle([0, VH, W, H], fill=CAPBG)
    if caption:
        lines = wrap(caption, f_cap, W - 140)
        y0 = VH + (H - VH) / 2 - (len(lines) * 46) / 2 + 23
        for i, ln in enumerate(lines):
            d.text((W / 2, y0 + i * 46), ln, font=f_cap, fill=(255, 255, 255), anchor="mm")
    return fr_


def caption_chunks(display, words, dur):
    """Split a sentence into ≤2-line chunks; chunk start times come from the spoken word timestamps."""
    dw = display.split()
    lines = wrap(display, f_cap, W - 140)
    nchunks = math.ceil(len(lines) / 2)
    if nchunks <= 1:
        return [(0.0, display)]
    per = math.ceil(len(dw) / nchunks)
    out = []
    spoken = [w for w in words if any(c.isalnum() for c in w[0])]
    for k in range(nchunks):
        part = dw[k * per:(k + 1) * per]
        if not part:
            continue
        j = round(k * per * len(spoken) / len(dw))
        t = spoken[j][1] if (k and j < len(spoken)) else (dur * k / nchunks if k else 0.0)
        out.append((t, " ".join(part)))
    return out


def main():
    shutil.rmtree(WORK, ignore_errors=True)
    os.makedirs(WORK); os.makedirs(OUT, exist_ok=True)
    # ---- timeline ----
    t = 0.0
    events = []          # per shot: dict with camera keyframes, highlight state, captions
    audio_clips = []     # (start_s, wav path)
    cues = []            # (start, end, text)
    for i, shot in enumerate(shots):
        rects = meta["rects"][shot["id"]]
        whole = bool(shot["target"].get("whole"))
        parts = [rects] if "cut" not in shot else [[r] for r in rects]
        ev = {"shot": shot, "idx": i, "side": shot["page"], "whole": whole, "start": t, "moves": [(t, parts[0])]}
        t += LEAD
        for j, item in enumerate(shot["say"]):
            if "cut" in shot and j == shot["cut"]:
                ev["moves"].append((t, parts[1])); t += CUTPAUSE
            key = f"{shot['id']}_{j}"
            tm = timings[key]
            display = item if isinstance(item, str) else item["text"]
            audio_clips.append((t, os.path.join(DIR, "audio", key + ".wav")))
            chunks = caption_chunks(display, tm["words"], tm["duration"])
            for k, (ct, txt) in enumerate(chunks):
                end = t + (chunks[k + 1][0] if k + 1 < len(chunks) else tm["duration"] + GAP)
                cues.append((t + ct, end, txt))
            t += tm["duration"] + GAP
        t += TAIL
        ev["end"] = t
        events.append(ev)
    total = t
    nframes = fr(total)
    # ---- audio ----
    mix = np.zeros(int(math.ceil(total * SR)) + SR, dtype=np.float32)
    for st, path in audio_clips:
        a, sr = sf.read(path, dtype="float32"); assert sr == SR
        s0 = int(round(st * SR)); mix[s0:s0 + len(a)] += a
    raw_wav = os.path.join(WORK, "narration.wav")
    sf.write(raw_wav, mix[: int(round(total * SR))], SR, subtype="PCM_16")
    # ---- frames ----
    seq = []   # (png path, nframes)
    prev_cam = None
    prev_side = None
    for ev in events:
        if ev["side"] != prev_side:
            prev_cam = None      # flipping the sheet: cut, don't pan across sides
        prev_side = ev["side"]
        f0, f1 = fr(ev["start"]), fr(ev["end"])
        # camera schedule inside this shot
        keys = []
        for (mt, rs) in ev["moves"]:
            keys.append((fr(mt), rs, fit(rs)))
        f = f0
        while f < f1:
            # current camera segment
            k = max(n for n in range(len(keys)) if keys[n][0] <= f)
            kf, rs, target = keys[k]
            from_cam = prev_cam if k == 0 else keys[k - 1][2]
            if from_cam is None:
                from_cam = target
            mf = fr(MOVE)
            tsec = f / FPS
            cap = next((c[2] for c in cues if c[0] <= tsec < c[1]), "")
            if f - kf < mf and from_cam != target:
                cam = lerp_cam(from_cam, target, (f - kf + 1) / mf)
                im = draw_frame(cam, ev["side"], rs, ev["whole"], ev["shot"], cap, ev["idx"])
                p = os.path.join(WORK, f"f{len(seq):06d}.png"); im.save(p, compress_level=1)
                seq.append((p, 1)); f += 1
                continue
            # hold until next camera key, next caption change, or shot end
            nxt = [f1] + [kk[0] for kk in keys if kk[0] > f] + [fr(c[0]) for c in cues if fr(c[0]) > f] + [fr(c[1]) for c in cues if fr(c[1]) > f]
            fe = min(nxt)
            im = draw_frame(target, ev["side"], rs, ev["whole"], ev["shot"], cap, ev["idx"])
            p = os.path.join(WORK, f"f{len(seq):06d}.png"); im.save(p, compress_level=1)
            seq.append((p, fe - f)); f = fe
        prev_cam = keys[-1][2]
        print(f"[render] {ev['shot']['id']} done ({len(seq)} images)", flush=True)
    assert sum(n for _, n in seq) == nframes, (sum(n for _, n in seq), nframes)
    lst = os.path.join(WORK, "frames.txt")
    with open(lst, "w") as fh:
        for p, n in seq:
            fh.write(f"file '{p}'\nduration {n / FPS:.6f}\n")
        fh.write(f"file '{seq[-1][0]}'\n")
    mp4 = os.path.join(OUT, "STAT251_Exam3_Cheat_Sheet_Walkthrough.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst, "-i", raw_wav,
                    "-vf", f"fps={FPS},format=yuv420p", "-fps_mode", "cfr", "-c:v", "libx264", "-preset", "medium", "-crf", "20",
                    "-tune", "stillimage", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000", "-c:a", "aac", "-b:a", "160k",
                    "-t", f"{nframes / FPS:.3f}", "-movflags", "+faststart", mp4], check=True)
    # ---- captions ----
    def ts(x, sep):
        ms = int(round(x * 1000)); h_, ms = divmod(ms, 3600000); m_, ms = divmod(ms, 60000); s_, ms = divmod(ms, 1000)
        return f"{h_:02d}:{m_:02d}:{s_:02d}{sep}{ms:03d}"
    with open(os.path.join(OUT, "STAT251_Exam3_Cheat_Sheet_Walkthrough.srt"), "w") as fh:
        for n, (a, b, txt) in enumerate(cues, 1):
            fh.write(f"{n}\n{ts(a, ',')} --> {ts(b, ',')}\n{txt}\n\n")
    with open(os.path.join(OUT, "STAT251_Exam3_Cheat_Sheet_Walkthrough.vtt"), "w") as fh:
        fh.write("WEBVTT\n\n")
        for a, b, txt in cues:
            fh.write(f"{ts(a, '.')} --> {ts(b, '.')}\n{txt}\n\n")
    with open(os.path.join(OUT, "CHAPTERS.md"), "w") as fh:
        fh.write("# Cheat-sheet walkthrough — chapters\n\n")
        for ev in events:
            m, s_ = divmod(int(ev["start"]), 60)
            fh.write(f"- {m}:{s_:02d} — Side {ev['side']}: {ev['shot']['label']} — {ev['shot']['use']}\n")
    print(f"[render] {total:.1f}s, {len(seq)} images, {len(cues)} captions → {mp4}")


if __name__ == "__main__":
    main()
