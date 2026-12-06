# QA REPORT — STAT 251 Exam 3 final-review video

Generated 2026-12-06T23:21:35.908Z by `npm run qa`. Every value below is measured from files on disk.

## 1. Final media (ffprobe + EBU R128)

| File | Path | Size | Duration | Video | Audio | Chapters | Subtitles | Loudness |
|---|---|---|---|---|---|---|---|---|
| Full video | `out/STAT251_Exam3_Complete_Explainer.mp4` | 142.0 MB (148913937 B) | **43:04** (2584.27 s) | h264 (High) 1920×1080, 30/1 fps, yuvj420p, 16:9 | aac 48000 Hz, 1 ch, 158 kb/s | 15 | none | -16.1 LUFS / -1.3 dBTP |
| Mobile 720p | `out/STAT251_Exam3_Mobile_720p.mp4` | 57.6 MB (60391016 B) | **43:04** (2584.27 s) | h264 (High) 1280×720, 30/1 fps, yuv420p, 16:9 | aac 44100 Hz, 1 ch, 80 kb/s | 15 | mov_text | -16.2 LUFS / -0.9 dBTP |
| Narrated sample | `out/STAT251_Exam3_Narrated_Sample.mp4` | 4.0 MB (4216809 B) | **1:13** (73.43 s) | h264 (High) 1920×1080, 30/1 fps, yuvj420p, 16:9 | aac 48000 Hz, 1 ch, 156 kb/s | 0 | none | -16.1 LUFS / -1.4 dBTP |

* **Runtime requirement 30:00 ≤ duration ≤ 45:00:** ✅ PASS (43:04).
* Both a video and an audible audio stream are present: ✅.
* Last render command: `npm run render:full` (= `tsx tools/render.ts full`; Remotion 4.0.540 `renderMedia`, codec h264, CRF 20, concurrency 4, chapter-sized chunks + lossless concat + one AAC mux with `-map_chapters`). Mobile: `npm run render:mobile`.
* Pixel format: the full render is tagged `yuvj420p` (full-range JPEG frames from Remotion). It plays everywhere tested. The mobile file is standard `yuv420p`.

## 2. Timing (from the actual audio, not word counts)

* Timeline: **43:04** (77528 frames at 30 fps).
* Speech alone: 39:59. The rest is pauses: 0.25 s between sentences, 0.45 s after each paragraph, a 1.2 s hold after 13 worked results, 1.6 s chapter cards, a 4 s title and a 2 s ending.
* Speaking rate: 5700 script words in 40.00 min = **142.5 script-WPM**. Counting numerals as spoken (e.g. "3.40763" → 6 spoken words) it is 158.5 spoken-WPM. The engine speed is 0.92 (slightly slower than default). Nothing was sped up or cut.
* Visual changes: 60 scenes, 364 sentence-timed beats → a meaningful visual update on average every **7.1 s** (target 7–20 s).

## 3. Source-script coverage

* Locked script SHA-256 `db28833c8c0a243edb926517dc964d54c2cf47e4c501ac0bd65a380eef2f7adb` (matches the uploaded file).
* **14/14 chapters**.
* **86 NARRATION paragraphs → 86 narrated paragraphs**: missing 0, extra 0, duplicates 0. This is an independent scan in `tests/coverage.test.ts`.
* 425 sentences and 5700 words.
* **75 ON-SCREEN EQUATIONS groups → 75 shown**: missing 0, extra 0. Each group is rendered verbatim: words as text, backtick segments with KaTeX, R column names as monospace code.
* Not spoken: the preface, chapter headings (shown as chapter cards), ON-SCREEN EQUATIONS, VISUAL DIRECTION, and the silent production notes (lines 1–436).
* **Spoken text vs captions:** captions are the exact script words. Markdown emphasis such as `**number**` and `\`Estimate\`` is stripped; no words are changed.
  The speech engine gets a pronunciation-only copy (`tools/spoken.ts`). It turns "p-hat" into "p hat" and "3.40763" into "three point four zero seven six three", reads `Pr(>|t|)` as "P R of greater than absolute t", and pins phonemes for ANOVA and Airbnb. Emphasis capitals (NOT, SAME) are read as normal words. No words are added or reordered, and no LaTeX ever reaches the voice (test).
* **Example attribution:**
  * Professor/lecture examples (parent ages, both GPA fits, HSGPA+ACT, R² 0.6859, diagnostics p-values, concrete ANOVA) are amber with "COURSE NUMBERS — UNCHANGED".
  * Final Review R examples (Airbnb, salary, 51/15/93 counts) are purple with "SUPPLIED FINAL REVIEW R FILE — UNCHANGED".
  * Soccer cases are green with "ILLUSTRATION / HYPOTHETICAL DATA".
  * The alternate GPA fit (2.2996 + 0.2916) appears only inside a "different slide, different fitted model" warning and is never combined with the study-guide fit.

| Ch | Title | Time | Paragraphs | Math groups (total/shown) | Scenes | Words |
|---|---|---|---|---|---|---|
| 01 | The entire course unit in one idea | 0:04–2:07 | 4 | 4/4 | 4 | 299 |
| 02 | Response, predictors, and the basic regression line | 2:07–5:07 | 6 | 5/5 | 3 | 423 |
| 03 | Residuals, the least-squares line, and R-squared | 5:07–7:50 | 6 | 6/6 | 5 | 384 |
| 04 | Reading the R summary: significance versus useful prediction | 7:50–11:03 | 6 | 4/4 | 4 | 426 |
| 05 | Professor's final-exam GPA example, worked slowly | 11:03–14:00 | 5 | 6/6 | 4 | 328 |
| 06 | Multiple linear regression: holding everything else constant | 14:00–17:11 | 6 | 4/4 | 4 | 390 |
| 07 | Categorical predictors and how to build an equation from R | 17:11–20:11 | 6 | 6/6 | 3 | 379 |
| 08 | Interactions: when two predictors work together | 20:11–23:16 | 5 | 6/6 | 3 | 340 |
| 09 | Logistic regression: from a formula to a probability | 23:16–26:35 | 6 | 6/6 | 4 | 448 |
| 10 | Confusion matrices, accuracy, and the naïve classifier | 26:35–29:06 | 5 | 5/5 | 3 | 321 |
| 11 | One-way ANOVA: are the group averages different? | 29:06–32:20 | 6 | 6/6 | 4 | 447 |
| 12 | Tukey comparisons and two-way ANOVA | 32:20–35:10 | 6 | 4/4 | 3 | 407 |
| 13 | Statistical process control and the Western Electric rules | 35:10–39:42 | 10 | 7/7 | 9 | 611 |
| 14 | Final-exam practice: identify the tool before touching a formula | 39:42–43:02 | 9 | 6/6 | 7 | 497 |

## 4. Accuracy checks (unit tests: 33 passed, 0 failed)

- ✅ locked script checksum
- ✅ independent scan: NARRATION paragraphs ↔ manifest, exactly once and in order
- ✅ manifest matches a fresh parse
- ✅ captions reproduce every paragraph's exact words once, in order
- ✅ every ON-SCREEN EQUATIONS group (75) is shown at least once; no extra groups
- ✅ production metadata is never spoken
- ✅ all 75 ON-SCREEN EQUATIONS groups typeset
- ✅ storyboard math typesets
- ✅ parent ages
- ✅ study-guide GPA prediction and residual
- ✅ multiple regression HSGPA 4, ACT 28
- ✅ Airbnb Manhattan intercept
- ✅ salary interaction model
- ✅ soccer interaction slopes
- ✅ logistic probabilities
- ✅ classification counts
- ✅ concrete one-way ANOVA
- ✅ R² percentages
- ✅ moving-range example
- ✅ runtime between 30:00 and 45:00
- ✅ every sentence has non-empty audio and lies inside its scene
- ✅ no overlapping speech; captions ordered and non-overlapping
- ✅ captions start within 0.25 s of their sentence audio and are at most ~2 lines
- ✅ no silent gap longer than 2 s except chapter cards / title
- ✅ scene beats change the picture every ~25 s or faster on average
- ✅ Rule 1: 0.47 beyond 0.46; exactly 0.46 is not
- ✅ Rule 2: script example 0.445, 0.415, 0.451 triggers
- ✅ Rule 2: opposite sides do not trigger; boundary 0.44 does not count
- ✅ Rule 3: script example 0.425, 0.429, 0.416, 0.431, 0.427 triggers
- ✅ Rule 3: mixed sides do not trigger
- ✅ Rule 4: eight consecutive above, within limits
- ✅ Rule 4: an interruption (or a point ON the centre line) breaks the run
- ✅ teaching sequences in the video trigger exactly the intended rule

Required values, all asserted in `tests/math.test.ts`:
* parent ages: 51.5519 and 42.7149
* study-guide GPA: prediction 3.40763, residual +0.09237
* multiple GPA: 1.1128 + 1.6620 + 0.6608 = 3.4356
* Airbnb Manhattan intercept: 227.08
* salary: 3466.673, residual +33.327 (598.08 + 76.468 − 49.4)
* logistic: 0.5, 0.7310586, and 0.119 at h = 0
* classification: 66/93 = 70.97%, 27/93 = 29.03%, 61/93 = 65.59%
* concrete ANOVA: SSG 384, SSE 6, F = 192, df (2, 6), p = 3.64133 × 10⁻⁶ (computed from the F distribution)
* moving-range example: σ̂ = 0.024/1.128 ≈ 0.0213

**Western Electric** (`tests/western-electric.test.ts`): all four rules have positive and negative cases. "Beyond" is strict, rules 2–4 require the same side, and windows are consecutive. Every teaching sequence drawn in the video triggers exactly its intended rule, and the stable chart triggers none.

**Protected distinctions** (shown on screen and voiced in the script): R² ≠ accuracy · coefficient Std. Error ≠ residual standard error · logistic coefficient ≠ percentage points · positive residual = above the line · overall F significant ≠ each predictor significant · ANOVA rejection ≠ all pairs differ · interaction judged by its p-value · control limits ≠ specification limits.

**Hypothetical R panels:** the soccer `lm`, `TukeyHSD` and two-way `aov` outputs are invented. They are labelled "hypothetical (illustration)" and their t, F and p values were computed from their own estimates and degrees of freedom so they stay internally consistent. The concrete `aov` panel uses only the lecture's numbers. No invented output is presented as the professor's.

## 5. Audio and captions

* Engine: **Kokoro-82M (local neural TTS, Apache-2.0)**, voice `af_heart`, speed 0.92. It is not OS/espeak TTS and not an imitation of any proprietary voice.
* All 425 sentence clips are present and non-empty. Each is cached with a content hash of voice + speed + text, plus its duration and word timestamps (`public/audio/sentence_timings.json`). Format: 24 kHz mono PCM16.
* Assembly is sample-accurate: each clip is placed at its own sample offset. Normalisation is linear two-pass EBU R128 to −16 LUFS. Audio is muxed once over the whole video, so there are no seams, cut-offs or double playback.
* **Intelligibility:** Whisper `small.en` transcribed every 5th sentence (85 sentences, 1306 words). **WER = 1.23%**. The worst cases are mostly notation spelling such as "H0" or "R2". Details are in `out/asr_check.json`.
* Captions: 638 cues, 10–95 characters each (at most 2 lines at 40 px), with no overlaps. Every sentence's first cue starts within 0.25 s of its audio (test). Boundaries inside a sentence come from the TTS word timestamps.
* Silences ≥ 2 s in the narration: 15, of which **0 are unexplained**. 0:00 (5.8 s, title card); 2:06 (2.3 s, chapter card 2); 5:06 (2.3 s, chapter card 3); 7:49 (2.3 s, chapter card 4); 11:03 (2.3 s, chapter card 5); 13:59 (2.3 s, chapter card 6); 17:11 (2.3 s, chapter card 7); 20:10 (2.3 s, chapter card 8); 23:15 (2.3 s, chapter card 9); 26:35 (2.3 s, chapter card 10); 29:05 (2.3 s, chapter card 11); 32:20 (2.3 s, chapter card 12); 35:10 (2.3 s, chapter card 13); 39:41 (2.3 s, chapter card 14); 43:01 (2.5 s, ending).

## 6. Visual checks

* I rendered and inspected stills of every scene (`npm run stills -- --all`), including chapters 02, 05, 07, 09, 11 and 13, plus a 75-second narrated sample (Ch 05 worked example and Ch 13 Rule 2) before the full render.
* Issues found and fixed:
  * Formula labels shrank the math: labels now go on their own line.
  * Long headings overflowed: they now auto-shrink.
  * R-output notes ran off-screen: they now sit below the panel.
  * Confusion-matrix overflow and interaction-plot labels clipped: both fixed.
  * A confusion cell was ambiguous: the script gives only the off-diagonal total (27), so the two error cells show "?" with "93 − 66 = 27".
* Formula boxes measure their content after fonts load and scale it down to fit, so no equation is clipped. KaTeX runs with `throwOnError` for every overlay (test), so no raw markup can appear.
* Known cosmetic items: a few headings cross-fade during the first 0.5 s of a beat, and some secondary labels are small on the 720p file.

## 7. Notes and limitations

* **Voice:** no licensed cloud-TTS credentials or human recording were provided. The narration is a local neural voice, which the prompt allows as the fallback. You can drop a licensed track into the pipeline (see README).
* **Source files:** the professor's slide PDFs, study guide and `Final Review.Rmd` were not in the upload. All course numbers come from the locked script, which states their sources.
* **Remotion license:** the free tier covers individuals; organisational commercial use needs a company license.

## 8. Scene-by-scene mapping

| Time | Scene | Paragraphs | Beats | Math groups | Tag | Visual |
|---|---|---|---|---|---|---|
| 0:05–0:40 | `c01-intro` | c01p1 | 5 | — | soccer | Four-panel goalkeeper introduction: number, yes/no, group means, time series. |
| 0:40–1:06 | `c01-map` | c01p2 | 5 | c01m1, c01m2, c01m3, c01m4 | concept | Decision map: numerical → linear; binary → logistic; groups → ANOVA; time → control chart. |
| 1:06–1:42 | `c01-priorities` | c01p3 | 4 | — | exam | Study-guide priorities, including: no one-way ANOVA calculations on the final. |
| 1:42–2:07 | `c01-labels` | c01p4 | 3 | — | concept | Labeling convention: soccer analogies vs professor / course-material examples. |
| 2:08–2:51 | `c02-roles` | c02p1, c02p2 | 6 | — | soccer | Response vs predictor; simple vs multiple regression. |
| 2:51–3:59 | `c02-line` | c02p3, c02p4 | 10 | c02m1, c02m2 | soccer | Hypothetical scatter of training hours vs reaction time; fitted line, intercept, slope. |
| 3:59–5:07 | `c02-parents` | c02p5, c02p6 | 9 | c02m3, c02m4, c02m5 | professor | Professor's fitted line father age = 7.3669 + 0.8837 mother age; predictions at 50 and 40; individual vs mean prediction. |
| 5:08–5:38 | `c03-residual` | c03p1 | 6 | c03m1 | soccer | Residual = actual − predicted; positive above the line, negative below. |
| 5:38–6:09 | `c03-sse` | c03p2 | 6 | c03m2 | soccer | Residuals cancel when added; squaring gives SSE; least squares minimizes SSE. |
| 6:09–7:00 | `c03-naive` | c03p3, c03p4 | 7 | c03m3, c03m4 | soccer | Naïve mean-only model morphs into the fitted line; R² = 1 − SSE/SST as an explained-share bar. |
| 7:00–7:21 | `c03-r` | c03p5 | 4 | c03m5 | concept | R² = r² in simple regression; r has a sign, R² does not. |
| 7:21–7:50 | `c03-prof` | c03p6 | 3 | c03m6 | professor | Professor's parent-age model: R² ≈ 0.6859, r ≈ +0.828. |
| 7:51–8:48 | `c04-coef` | c04p1, c04p2 | 8 | c04m2, c04m1 | concept | Original R-summary-style panel (hypothetical soccer model): Estimate, Std. Error, t value, Pr(>|t|), slope test. |
| 8:48–9:41 | `c04-model` | c04p3, c04p4 | 9 | c04m4, c04m3 | concept | Overall F-test, Multiple R-squared, Residual standard error vs coefficient Std. Error. |
| 9:41–10:04 | `c04-pvsr2` | c04p5 | 4 | — | soccer | Huge-n weak relation (tiny p, low R²) vs small-n informative model with uncertain coefficients. |
| 10:04–11:03 | `c04-diag` | c04p6 | 7 | — | professor | Diagnostics: random band, curve, funnel, Normal Q-Q; lecture check_regression p-values 0.475 / 0.0676 / 0.0181. |
| 11:05–12:01 | `c05-machine` | c05p1, c05p2 | 7 | c05m1 | professor | Study-guide GPA model as an equation machine; intercept and slope meaning. |
| 12:01–12:51 | `c05-predict` | c05p3 | 9 | c05m2, c05m3 | professor | HSGPA 4.0 → 3.40763; actual 3.50 → residual +0.09237 (above the line). |
| 12:51–13:33 | `c05-r2` | c05p4 | 6 | c05m4, c05m5 | professor | R² 0.1414; naïve mean 3.271 with SD 0.4476 vs fitted RMSE 0.4151. |
| 13:33–14:00 | `c05-warning` | c05p5 | 4 | c05m6 | professor | Warning: a different lecture GPA fit (2.2996 + 0.2916 HSGPA) — do not mix. |
| 14:02–14:53 | `c06-sliders` | c06p1, c06p2 | 7 | c06m1 | soccer | Multiple predictors; freezing two sliders while one changes illustrates 'holding constant'. |
| 14:53–16:06 | `c06-gpa` | c06p3, c06p4 | 8 | c06m2, c06m3 | professor | Lecture multiple GPA model; holding-constant interpretations; HSGPA 4 / ACT 28 → 3.4356. |
| 16:06–16:34 | `c06-ftest` | c06p5 | 3 | — | soccer | Overall F p-value small while one predictor's individual p is large (hypothetical R output). |
| 16:34–17:11 | `c06-adjr2` | c06p6 | 5 | c06m4 | professor | R² never drops when adding predictors; adjusted R² penalizes; lecture 24.38% vs 21.67%. |
| 17:13–18:00 | `c07-dummy` | c07p1, c07p2 | 6 | c07m1, c07m2 | concept | Indicator (dummy) variables; k levels → k−1 indicators; reference category. |
| 18:00–19:25 | `c07-airbnb` | c07p3, c07p4 | 12 | c07m3, c07m6, c07m4, c07m5 | review | Course R-review Airbnb price model: Bronx entire home reference; toggle Manhattan +87.45. |
| 19:25–20:11 | `c07-routine` | c07p5, c07p6 | 5 | — | exam | Soccer turf coefficient interpretation; exam routine for categorical equations. |
| 20:12–21:12 | `c08-concept` | c08p1, c08p2 | 8 | c08m1, c08m2 | soccer | Interaction concept; x + group (parallel) vs x * group (different slopes); D = 0/1 cases. |
| 21:12–21:53 | `c08-soccer` | c08p3 | 4 | c08m3, c08m4 | soccer | Made-up interaction model: beginner slope −0.02, experienced slope −0.005. |
| 21:53–23:16 | `c08-salary` | c08p4, c08p5 | 7 | c08m5, c08m6 | review | Course R-review salary interaction model: E=4, X=2 → 3466.673; residual +33.327; marginal slope 149.52 − 6.175X. |
| 23:17–24:21 | `c09-why` | c09p1, c09p2 | 8 | c09m1, c09m2 | concept | Straight line escapes 0–1; logistic transform of eta gives a bounded S-curve. |
| 24:21–24:59 | `c09-soccer` | c09p3 | 5 | c09m4 | soccer | Invented eta = −2 + 0.5h: h=4 → 0.5; h=6 → 0.731. |
| 24:59–26:09 | `c09-glm` | c09p4, c09p5 | 8 | c09m6, c09m3, c09m5 | soccer | glm(..., family = binomial); which level is modeled; 1 − p; log-odds, not percentage points; odds ratio. |
| 26:09–26:35 | `c09-history` | c09p6 | 4 | — | professor | Salary-and-gender lecture logistic example: historical dataset, not causal. |
| 26:37–27:31 | `c10-matrix` | c10p1, c10p2 | 8 | c10m5, c10m1, c10m2 | concept | 0.5 cutoff; confusion matrix; diagonal = correct; accuracy and misclassification. |
| 27:31–28:16 | `c10-course` | c10p3 | 6 | c10m3, c10m4 | review | Course R review counts: (51+15)/93 = 70.97% accuracy; 27/93 = 29.03%; naïve 61/93 = 65.59%. |
| 28:16–29:06 | `c10-traps` | c10p4, c10p5 | 7 | — | exam | Accuracy ≠ R²; rare-class warning (95 misses / 5 saves). |
| 29:07–30:02 | `c11-design` | c11p1, c11p2 | 8 | c11m1 | soccer | Three-method soccer experiment: factor, levels, response; one-way ANOVA hypotheses. |
| 30:02–30:35 | `c11-variation` | c11p3 | 6 | c11m2 | soccer | Between-group vs within-group variation; F = MSG/MSE. |
| 30:35–31:58 | `c11-concrete` | c11p4, c11p5 | 13 | c11m3, c11m4, c11m5 | professor | Professor's concrete-strength example: means 49/41/33; SSG 384, MSG 192, SSE 6, MSE 1, F 192, df (2,6), p ≈ 3.64e-6. |
| 31:58–32:20 | `c11-output` | c11p6 | 3 | c11m6 | exam | Exam emphasis: read the ANOVA factor row, F and Pr(>F); no hand arithmetic on the final. |
| 32:22–33:21 | `c12-tukey` | c12p1, c12p2 | 8 | c12m1 | soccer | Tukey HSD intervals (hypothetical): diff, lwr, upr, p adj; interval excluding 0 → pair differs; sign follows order. |
| 33:21–34:11 | `c12-twoway` | c12p3, c12p4 | 8 | c12m3, c12m4 | soccer | Two-way factorial design: three questions; interaction plot parallel then nonparallel. |
| 34:11–35:10 | `c12-output` | c12p5, c12p6 | 8 | c12m2 | exam | Two-way ANOVA output (hypothetical): read factor A, factor B and the A:B interaction rows separately. |
| 35:12–36:11 | `c13-intro` | c13p1, c13p2 | 9 | — | soccer | Process monitored over time; control chart with center line and ±1/2/3σ zones; control vs spec limits. |
| 36:11–36:45 | `c13-setup` | c13p3 | 6 | c13m3 | soccer | Teaching chart: CL 0.40, σ 0.02; zone boundaries; apply rules in time order. |
| 36:45–36:59 | `c13-rule1` | c13p4 | 3 | c13m4 | soccer | Rule 1: one point (0.47) beyond 3σ (0.46). |
| 36:59–37:27 | `c13-rule2` | c13p5 | 5 | c13m5 | soccer | Rule 2: 2 of 3 consecutive beyond 2σ on the same side (0.445, 0.415, 0.451); opposite sides do not count. |
| 37:27–37:52 | `c13-rule3` | c13p6 | 4 | c13m6 | soccer | Rule 3: 4 of 5 consecutive beyond 1σ on the same side (0.425, 0.429, 0.416, 0.431, 0.427). |
| 37:52–38:13 | `c13-rule4` | c13p7 | 4 | c13m7 | soccer | Rule 4: eight consecutive on the same side of the center, all within limits; mirror below. |
| 38:13–38:41 | `c13-order` | c13p8 | 4 | — | concept | Consecutive windows; strictly beyond; a signal means investigate. |
| 38:41–39:19 | `c13-mr` | c13p9 | 5 | c13m2, c13m1 | soccer | Moving ranges; σ̂ = MR̄/1.128; CL = mean; limits = mean ± 3σ̂ (small hypothetical example). |
| 39:19–39:42 | `c13-checklist` | c13p10 | 6 | — | exam | Ordered four-question checklist for naming the violated rule. |
| 39:43–40:22 | `c14-slr` | c14p1, c14p2 | 6 | c14m1, c14m2 | exam | Name the method first; simple linear regression cues. |
| 40:22–40:49 | `c14-mlr` | c14p3 | 6 | — | exam | Multiple regression with categories and interactions: exam steps. |
| 40:49–41:19 | `c14-logistic` | c14p4 | 5 | c14m3, c14m4 | exam | Binary response: logistic steps, 1 − p, accuracy from the diagonal. |
| 41:19–41:48 | `c14-anova` | c14p5 | 5 | c14m5 | exam | Group means: one-way ANOVA output, Tukey for pairs, two-way interaction row. |
| 41:48–42:06 | `c14-control` | c14p6 | 3 | c14m6 | exam | Process control recognition and the four rules. |
| 42:06–42:29 | `c14-questions` | c14p7 | 2 | — | exam | Match the measurement to the question asked. |
| 42:29–43:02 | `c14-close` | c14p8, c14p9 | 4 | — | concept | Revision habit and the final pipeline: question wording → model → equation/output → interpretation. |
