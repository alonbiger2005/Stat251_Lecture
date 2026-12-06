# STAT 251 Exam 3 — From Zero to Exam-Ready (narrated explainer video)

A deterministic, programmatic ~43-minute 1080p30 lesson built from the **locked** script
`script/STAT251_Exam3_Video_Narration_Script.md` (SHA-256 in `script/*.sha256`).

The stack:
* **Remotion 4** with React and TypeScript.
* **KaTeX** for all math.
* **Original SVG** soccer and statistics visuals.
* **Local neural narration** (Kokoro-82M, Apache-2.0). No API key is needed.

| Output | Path |
|---|---|
| Full video (1920×1080, 30 fps, H.264 + AAC, chapter markers) | `out/STAT251_Exam3_Complete_Explainer.mp4` (git-ignored, regenerate with `npm run render:full`) |
| 720p mobile variant (soft subtitles) | `out/STAT251_Exam3_Mobile_720p.mp4` |
| Narrated 75 s sample (Ch 05 + Ch 13) | `out/STAT251_Exam3_Narrated_Sample.mp4` |
| Captions | `out/STAT251_Exam3_Captions.srt`, `.vtt` |
| Chapter index | `out/CHAPTER_TIMESTAMPS.md` (+ `out/ffmetadata.txt` embedded in the MP4) |
| Source mapping | `manifest.json` (every paragraph / sentence / math group), `storyboard.json` (scene → paragraphs, beats, math, render range), `timeline.json` (sentence → speech file → time) |
| Narration | `public/audio/narration.flac` (lossless), per-sentence WAVs in `public/audio/sentences/` (git-ignored, cached) |
| QA | `QA_REPORT.md` (`npm run qa`) |

## Layout

```
script/            locked script + checksum + the master prompt
tools/             parse-script · spoken (pronunciation only) · tts_kokoro.py · build-timeline · render · render-stills · asr_check.py · qa
src/components/    Chrome (Header, NarrationCaption, FormulaPanel), Cards (Title/ChapterCard), stat.tsx
                   (LinearPlot, ModelErrorComparison, EquationStep, RConsoleHighlight, DummyVariableSwitch,
                   InteractionPlot, LogisticCurve, ProbabilityBar, ConfusionMatrix, ANOVAGroupDots,
                   TukeyIntervalPlot, ControlChartZones/WesternElectricWindow), soccer.tsx (SoccerPitch, players)
src/scenes/        PanelScene (data-driven beats), illustrations, generic helpers
src/math/          MathGroup (renders the script's ON-SCREEN EQUATIONS verbatim), westernElectric.ts (rule detection)
src/storyboard.ts  every paragraph → scene; sentence-level visual beats; where each math group appears
tests/             coverage, numeric checks, Western Electric rules, KaTeX parse, timing
```

## One-command setup

```bash
npm install
```

You also need Node 20+, ffmpeg/ffprobe and a Chrome headless shell (set `REMOTION_BROWSER` if it is not at the path in `tools/remotion-common.ts`).

### Narration provider

The default is **Kokoro-82M**, a local neural voice: `af_heart`, US English, speed 0.92. Install it once:

```bash
uv venv -p python3.12 /opt/tts/venv
```

```bash
VIRTUAL_ENV=/opt/tts/venv uv pip install --index-url https://download.pytorch.org/whl/cpu --extra-index-url https://pypi.org/simple --index-strategy unsafe-best-match torch kokoro soundfile "numpy<2"
```

```bash
curl -L -o /opt/tts/en_core_web_sm-3.7.1-py3-none-any.whl https://huggingface.co/spacy/en_core_web_sm/resolve/main/en_core_web_sm-any-py3-none-any.whl
```

```bash
VIRTUAL_ENV=/opt/tts/venv uv pip install /opt/tts/en_core_web_sm-3.7.1-py3-none-any.whl
```

`.env.example` lists the variables; no secrets are used. To use a licensed cloud voice or a human recording instead, write one WAV per sentence id into `public/audio/sentences/` (mono, 24 kHz, PCM16), update `public/audio/sentence_timings.json` durations, then run `npm run timeline`. Captions, scenes and the runtime all follow the new audio.

## Build, preview, render

```bash
npm run build:data
```

`build:data` runs `manifest`, then `narrate` (≈12 min on 4 CPU cores, cached), then `timeline`.

```bash
npm run typecheck && npm test
```

```bash
npm run studio
```

```bash
npm run stills -- c05-predict c13-rule2
```

```bash
npm run render:sample
```

```bash
npm run render:full
```

```bash
npm run render:mobile
```

```bash
npm run qa
```

`render:full` renders chapter-sized chunks into `out/chunks/` (resumable: delete a chunk to redo it), concatenates them losslessly and muxes the narration (AAC 160 kb/s, 48 kHz) and chapter markers once.

To restore the narration without re-synthesising:

```bash
ffmpeg -i public/audio/narration.flac public/audio/narration.wav
```

## Captions

Captions show the exact script words, split at clause boundaries. Cue times come from the TTS word timestamps of each sentence.

## Licensing

* **Remotion** is free for individuals, small companies of up to 3 people, and non-profits. Organisational commercial use needs a company license.
* **Kokoro-82M** is Apache-2.0. **KaTeX** is MIT. The **Inter** and **JetBrains Mono** fonts are SIL OFL.
* All soccer visuals are original SVG. No footage, logos, real players or university marks are used.
