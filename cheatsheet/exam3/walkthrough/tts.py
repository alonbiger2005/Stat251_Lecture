"""Synthesise the walkthrough narration, one WAV per sentence, with Kokoro-82M (same voice as the Exam 3 video).

Reads  shots.json ; writes audio/<shot>_<n>.wav and audio/timings.json {key: {duration, hash, words}}.
Cached: a sentence is re-synthesised only when its spoken text, voice or speed changes.
Run with the TTS venv:  /opt/tts/venv/bin/python cheatsheet/exam3/walkthrough/tts.py
"""
import hashlib, json, os
import numpy as np
import soundfile as sf

DIR = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(DIR, "audio")
VOICE = os.environ.get("NARRATION_VOICE", "af_heart")
SPEED = float(os.environ.get("NARRATION_SPEED", "0.92"))
SR = 24000


def trim(a, thresh=0.006, margin=0.03):
    win = int(0.01 * SR); n = len(a) // win
    rms = np.sqrt((a[: n * win].reshape(n, win) ** 2).mean(axis=1))
    v = np.where(rms > thresh)[0]
    if len(v) == 0:
        return a, 0.0
    s = max(0, v[0] * win - int(margin * SR)); e = min(len(a), (v[-1] + 1) * win + int(margin * SR))
    return a[s:e], s / SR


def main():
    from kokoro import KPipeline
    shots = json.load(open(os.path.join(DIR, "shots.json")))
    os.makedirs(OUT, exist_ok=True)
    tpath = os.path.join(OUT, "timings.json")
    timings = json.load(open(tpath)) if os.path.exists(tpath) else {}
    pipe = None
    for shot in shots:
        for i, item in enumerate(shot["say"]):
            spoken = item if isinstance(item, str) else item["say"]
            key = f"{shot['id']}_{i}"
            h = hashlib.sha1(f"{VOICE}|{SPEED}|{spoken}".encode()).hexdigest()
            wav = os.path.join(OUT, key + ".wav")
            if timings.get(key, {}).get("hash") == h and os.path.exists(wav):
                continue
            pipe = pipe or KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M")
            chunks, words, off = [], [], 0.0
            for r in pipe(spoken, voice=VOICE, speed=SPEED, split_pattern=None):
                a = r.audio.numpy().astype(np.float32)
                for tk in r.tokens or []:
                    if tk.start_ts is not None and tk.end_ts is not None:
                        words.append([tk.text, off + tk.start_ts, off + tk.end_ts])
                chunks.append(a); off += len(a) / SR
            audio, cut = trim(np.concatenate(chunks))
            dur = len(audio) / SR
            sf.write(wav, audio, SR, subtype="PCM_16")
            timings[key] = {"duration": dur, "hash": h, "words": [[w, max(0, s - cut), min(dur, e - cut)] for w, s, e in words]}
            print(f"[tts] {key} {dur:.2f}s", flush=True)
            json.dump(timings, open(tpath, "w"))
    json.dump(timings, open(tpath, "w"))
    print("total speech %.1fs" % sum(v["duration"] for v in timings.values()))


if __name__ == "__main__":
    main()
