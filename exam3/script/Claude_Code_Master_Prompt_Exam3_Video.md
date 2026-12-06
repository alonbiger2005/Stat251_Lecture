# CLAUDE CODE MASTER PROMPT — BUILD THE STAT 251 EXAM 3 FINAL REVIEW VIDEO

## Role and task

You are an end-to-end educational-video engineer, motion designer, math educator, precise technical editor, accessibility specialist, and quality-control reviewer. **Create a finished narrated, illustrated educational MP4, not just a storyboard, outline, slides, sample code, or an unfinished proof of concept.** The intended learner starts with almost no background knowledge. Teach rather than merely display answers. The learner wants an actual **30–45 minute** lesson, with very clear English narration, progressive equation reveals, and comprehensible visual examples.

The attached companion file is:

- `STAT251_Exam3_Video_Narration_Script.md` — **locked source** with 14 chapters, exact narration, mathematical overlays, professor/course examples, and visual cues.

Read the entire file before starting. The **professor's Exam 3 study guide** is reflected in its coverage and overrides any tendency to add unrelated topics. The supporting original materials, if accessible, are `Study Guide for Exam 3 - STAT 251.docx`, Module 7 and 8 annotated slide PDFs, and `Final Review.Rmd`. The video must follow the companion script, not silently rewrite the curriculum. Label course-derived examples as professor/lecture/review examples and invented soccer illustrations as teaching analogies.

## Critical acceptance criteria — timing and completeness

- **The FINAL exported MP4 must run between 30:00 and 45:00, inclusive. Do not exceed 45:00.** Target 39–43 minutes for margin. Verify the actual running time by `ffprobe` / media metadata after render; do not claim compliance based only on estimated word count.
- The narration has roughly **5,900 spoken words**, which should fit with a clear, intelligible conversational pace approximately **145–155 WPM**, plus selected 1–2-second instructional equation holds. Choose a voice and edit timing so the video falls inside the limit **without accelerated/chipmunk speech, cutting required explanations, or deleting the professor examples**.
- All 14 chapters, all professor/course examples, all exam-critical concepts, every question-solving heuristic, all FOUR Western Electric rules, and all required math-overlay groups must be present. No omitted chunks, no duplicate narration, no clipped conclusions.
- Video: **1920×1080, 16:9, 30 fps, H.264/AAC, intelligible narration, readable captions**. Also export a reasonably compressed 720p variant if resources permit.
- Deliver: full MP4, captions `.srt` and `.vtt`, chapter timestamp index, source project and build instructions, and a substantive QA report. Create actual files and verify their existence.

## Script parsing and vocal delivery — strict requirements

1. Treat as **spoken text ONLY** the paragraphs in each `**NARRATION**` block, ending immediately before `**ON-SCREEN EQUATIONS (not spoken)**`. Each `# CHAPTER XX` heading is a chapter cue, not automatically spoken unless the chapter title is naturally announced in the narration. Neither the preface nor the final silent production notes are narrated.
2. `**ON-SCREEN EQUATIONS (not spoken)**` values are math-overlays rendered visually, not literal text-to-speech content. `**VISUAL DIRECTION (not spoken)**` sections are instructions to the animation pipeline, not narration or subtitles.
3. Preserve script words faithfully and in order. Split narration into sensible segments per chapter/sentence, preserving punctuation and technical terms. Do not paraphrase professor examples. If the voice engine struggles with symbols, the **narration already explains equations verbally**; show LaTeX only on screen.
4. The spoken delivery should feel like a patient, knowledgeable tutor — paced, energetic enough to sustain attention, not a monotone recital. Pause briefly after predictions, solved residuals, key coefficients, and decisions. Avoid background music or keep it nearly inaudible; prioritize technical-word clarity.
5. **Never use robotic fallback speech such as `espeak`, `pyttsx3`, unlicensed OS speech, or generic system TTS** for the final audio; the user's previous video project had unintelligible audio. Prefer a good quality voice provider available with authorized credentials or a supplied human narration track. Do not claim you can use or export **official ChatGPT Voice**; it is not automatically available through Claude Code. If no suitable narration credentials or source audio are available, finish and validate the entire **visual pipeline**, render a playable visual-only preview if possible, and report clearly that the **narrated final MP4 is blocked by missing licensed voice/audio**. Never synthesize silently or claim a narrated finished film that is not present.
6. Use environment-variable secrets only (`.env.example` with no real credentials). Generate speech in small enough segments for provider limits; cache each audio segment; log duration, sample rate, and content checksum. Normalize levels and ensure there are no truncated words or abrupt joins. Generate captions from the **actual narration segment timings**, not guesses.

## Suggested technical architecture

- Default to **Remotion + React + TypeScript** for deterministic, reproducible animations, plus SVG for original soccer illustrations and charts. Check the current official Remotion instructions and license before choosing exact versions or render flags; do not blindly copy obsolete CLI syntax. If the existing project uses another high-quality deterministic pipeline, prefer reuse when genuinely equivalent.
- Use **KaTeX** or MathJax for all formulas. Required: true fractions, subscripts, superscripts, hats, bars, sigma, beta, sums, and Greek letters. Never show raw `\frac` or invisible/missing characters on screen. Show changes by highlighting one term at a time and substituting numbers step by step.
- Visual style: dark navy/charcoal base, restrained bright accent color, excellent contrast, modern educational broadcast look, clear chapter cards, minimal decorative clutter. Large formulas, at least 36px for important math, captions at least 36px at 1080p with readable background. Avoid data tables as full-screen visual walls; animate the specific R output rows being explained.
- Build **original** SVG soccer fields/players/goalkeeping drill icons — no copyrighted Premier League footage, broadcast assets, university logos, unlicensed music, or impersonated voices. Do not use images of the student or real named people unless expressly authorized. Label invented soccer examples `Illustration / hypothetical data`.
- Separate `src/components`, `src/scenes`, `src/data`, `src/math`, `script`, `public/audio`, `public/images`, `out`, and QA/test scripts. Use reusable components: `ChapterCard`, `CoefficientSpotlight`, `LinearPlot`, `ResidualPlot`, `ModelErrorComparison`, `EquationStep`, `RConsoleHighlight`, `DummyVariableSwitch`, `InteractionPlot`, `LogisticCurve`, `ProbabilityBar`, `ConfusionMatrix`, `ANOVAGroupDots`, `TukeyIntervalPlot`, `ControlChartZones`, `WesternElectricWindow`, `SoccerPitch`, `NarrationCaption`.

## Creative direction and detailed chapter requirements

**Ch 01 — The map.** Establish response versus predictor and four question types; animate a decision tree: numerical y → linear, binary y → logistic, numeric y across treatments → ANOVA, ordered-time process → control chart. Clearly mention the professor's priority on R-output interpretation and no ANOVA hand computations.

**Ch 02 — Linear basics.** Soccer reaction-time scatterplot; show fitted line; intercept and slope in correct units. Switch to **professor lecture** `father age = 7.3669 + 0.8837 × mother age`; show age 50 → `51.5519` and age 40 → `42.7149`. Teach single prediction versus mean prediction visually.

**Ch 03 — Least squares and R².** Animate residuals `y−ŷ` with one positive and one negative; square errors; compare mean-only naïve prediction vs best fit; render `R²=1−SSE/SST` and the professor's parent-age `R²≈.6859`, `r≈+.828` without confusing R² with classification accuracy.

**Ch 04 — Read R `summary(lm)`.** Highlight `Estimate`, `Std. Error`, `Pr(>|t|)`, `Residual standard error`, `Multiple R-squared`, and overall `F-statistic` p. Explain slope test, coefficient SE versus RMSE, and linearity / homoscedasticity / Normality residual diagnostics. Show actual lecture diagnostics p-values (0.475, 0.0676, 0.0181) with correct visual interpretation.

**Ch 05 — Professor Exam 3 GPA worked example.** Preserve EXACT equation `CGPA_hat=1.53399+0.46841*HSGPA`; HSGPA 4 → predicted `3.40763`; actual 3.5 → residual `+0.09237`. Explain R² `0.1414`, naïve mean `3.271`, naïve SD `0.4476`, fitted RMSE `0.4151`. Place a warning that the **other lecture GPA fit** `2.2996+0.2916 HSGPA` is a **different fitted model**; never combine its coefficients with the professor's Exam 3 R-work example.

**Ch 06 — Multiple linear regression.** Reveal `GPA_hat=1.1128+0.4155*HSGPA+0.0236*ACT`, holding the other predictor fixed. At HSGPA 4 / ACT 28 show `3.4356`. Separate individual t p-values vs overall F p-value. Highlight the lecture's `R²≈.2438` vs adjusted `R²≈.2167`; explain adjusted R² penalizes unnecessary predictors.

**Ch 07 — Categorical factors.** Visual reference category and k−1 indicator rule; construct equation using the **supplied Final Review R** Airbnb historical fitted values. Show Bronx entire home as reference and toggle Manhattan `+87.45` with other predictors fixed; model includes room categories and review/availability slopes. Label historical review dataset, not live Airbnb pricing.

**Ch 08 — Interactions.** Show `x + D` versus `x * D` distinction and two different slopes for beginner/experienced hypothetical goalkeepers. From the supplied **Final Review R** use salary model `2841.525+149.52*E+38.234*X−6.175*EX`; at E=4, X=2 → `3466.673`; if actual is 3500 → residual `33.327`. Emphasize interaction changes slope, not just intercept.

**Ch 09 — Logistic probability.** Show bounded sigmoid and `p=e^η/(1+e^η)`; hypothetical soccer `η=−2+.5h`; h=4 → 0.5; h=6 → 0.7311. Show which level R is modeling, complementary probability `1−p`, and coefficient direction on log-odds. Do not say a `.5` log-odds slope equals 50 percentage points.

**Ch 10 — Confusion matrix.** Actual vs predicted grid, diagonal correct, off-diagonal errors, accuracy and misclassification. From supplied Final Review R: `(51+15)/93=70.97%`; error `27/93=29.03%`; naive `61/93=65.59%`. Explain why class imbalance can make accuracy misleading.

**Ch 11 — One-way ANOVA.** Begin with hypothetical soccer three-method experiment, then switch to the **professor's real concrete-strength slide example**: means 49/41/33, grand mean 41; `SSG=384`, `MSG=192`, `SSE=6`, `MSE=1`, `F=192`, `df=(2,6)`, `p≈3.64133×10^{-6}`. ANOVA rejects “all equal” but cannot identify all significant pairs. **DO NOT turn this into an exam-style arithmetic drill**: explicitly show “Professor says ANOVA calculations are NOT required on the final; read R output instead.”

**Ch 12 — Tukey and two-way ANOVA.** Tukey `diff/lwr/upr/p adj`; interval excludes zero → pair significant; sign corresponds to comparison order. Two factors → three separate significance questions (factor A, factor B, A×B), nonparallel interaction plot, distinct p-values and interpretation. No invented exact R outputs presented as teacher originals.

**Ch 13 — Western Electric rules.** Build a fully original, accurate process-control chart. Center .40, SD .02, ±1 at .38/.42, ±2 at .36/.44, ±3 at .34/.46. One point .47 triggers Rule 1; in a three-observation window .445/.415/.451 gives Rule 2; in a five-observation window .425/.429/.416/.431/.427 gives Rule 3; eight successive points above .40 (within bounds) trigger Rule 4. Use exact **SAME-SIDE** logic and **CONSECUTIVE** windows. Include moving range `MR_i=|x_i−x_(i−1)|`, `sigma_hat=MRbar/1.128`, and `CL=mean`, `limits=mean±3sigma_hat`. No confusion between spec limits and control limits.

**Ch 14 — Final decision system.** Quick real-world-to-technique quiz cues, illustrated with charts/R snippets. End on question wording → correct model → equation or output → interpretation. Do not introduce additional curriculum outside this Exam 3 scope.

## Timing and editing plan

- Before synthesis, produce a timestamped storyboard for each chapter and each narration segment. Include source narration text, math overlays, visual cue, estimated duration, planned speech file, target render range, and final measured timing.
- Keep chapter transitions ~1 second each, but do not waste minutes on cinematic titles. Every scene must visually clarify the accompanying explanation. On average, change or update meaningful visual content every 7–20 seconds; no scrolling paragraph text as substitute for teaching.
- Prefer an estimated final around **41 minutes**; hard cap **45:00**. Speech rate should remain natural. If the first recorded estimate risks exceeding 45:00, remove long pauses and slow decorative transitions first; don't cut professor examples, equations, or required concepts. Report runtime math transparently.
- If audio is available, final scene end times must be based on actual word/phoneme alignment and real segment lengths. Never cut a sentence off to fit a scene duration. Captions should match actual spoken words, not the equations or production directions.

## Accuracy and compliance requirements

- Test numerical values by code (`assert`/unit tests):
  - `7.3669+.8837*50 == 51.5519` (floating tolerance); mother 40 → 42.7149.
  - `1.53399+.46841*4 == 3.40763`; `3.5−3.40763=.09237`.
  - `1.1128+.4155*4+.0236*28 == 3.4356`.
  - `2841.525+149.52*4+38.234*2−6.175*4*2 == 3466.673`; actual 3500 residual `33.327`.
  - `1/(1+e^{−1})≈0.7310586`.
  - Course one-way ANOVA: `F=192`, `df=2,6`, `p≈3.64133e−6`.
  - Logistic class counts: `66/93≈70.9677%`, `27/93≈29.0323%`, `61/93≈65.5914%`.
- Implement Western Electric pattern-detection tests for all 4 rules and negative examples: beyond strict thresholds, same-side requirement for 2/3 and 4/5, uninterrupted same-side 8-run.
- R² ≠ classification accuracy; coefficient `Std. Error` ≠ RMSE; logistic coef ≠ direct percentage-point effect; negative residual ≠ above line; a significant overall regression doesn't require each predictor significant; ANOVA rejection doesn't mean all pairs differ; interaction nonparallel pattern must be interpreted with p-values. Protect these distinctions in visuals and voice.
- Preserve source attribution: mother/father age, GPA, HSGPA/ACT, concrete strengths originate in annotated slides and/or Exam 3 guide. Airbnb and salary numeric models and 66/93 classification counts originate in the **supplied `Final Review.Rmd`** (whose internal heading says “BAS 320 Final Exam Review”), and should be labeled "Course R review example," not misrepresented as coming from the STAT 251 lecture PDF. Soccer cases are illustrative/hypothetical.

## Build artifacts and tests

Required project files:

1. `script/STAT251_Exam3_Video_Narration_Script.md` — verbatim copy of the attached source with SHA-256 recorded.
2. `src/` — editable, commented source code, reusable visuals, scene components, tests, and styles.
3. `storyboard.json` and `timeline.json` — complete mapping from every narration block / formula group to scene(s), speech file, and rendered time range.
4. `public/audio/` — actual licensed narration files (if available); `public/assets/` — original illustrations.
5. `out/STAT251_Exam3_Complete_Explainer.mp4` — narrated final MP4 **only if it really exists and has audio**, plus `out/STAT251_Exam3_Mobile_720p.mp4` when feasible.
6. `out/STAT251_Exam3_Captions.srt`, `.vtt`, and `out/CHAPTER_TIMESTAMPS.md`.
7. `README.md` with complete one-command setup, preview, render, caption and audio-provider steps; `.env.example` without keys; `QA_REPORT.md` with actual media probe report and source-coverage checks.

Checks before claiming DONE:

- Exact narration coverage: all 14 chapters, every spoken paragraph exactly once; every math group shown at least once. Explicitly count and report missing/extra paragraphs and math overlays.
- TypeScript/build validation and math parser validation. Every displayed formula must be rendered from KaTeX/MathJax successfully; verify no raw markup or clipped terms.
- Render previews from Chapters 02, 05, 07, 09, 11, and 13, visually inspect several representative frames, and render a narrated 60–90-second sample to test text legibility and speech clarity before the full render.
- Check final audio loudness, intelligibility, silence/overlap; verify captions align with narration (approximately within 0.25 seconds), captions are not overly long, no flash effects that obstruct reading, and no mistaken sign/order in equations.
- `ffprobe` final file: `30:00 <= duration <= 45:00`; 1920×1080, 30fps, supported H264/AAC; both video and audible audio streams exist. Log final file paths, byte sizes, last render command, and runtime in QA report.
- Explicitly report if full render not completed (for example missing audio credentials, unsupported codec, resource constraints, or failed export). Do **not** imply completed work from storyboard or preview-only outputs.

## Execution instruction

Proceed with implementation in the current project directory. Unpack the attached ZIP if necessary. Read the narration and visual notes thoroughly; construct source+audio+scene mapping; build representative scenes and narration preview; validate timing; then render and verify the complete 30–45-minute video. Choose reasonable default animations and visual style without unnecessary clarification, unless an actual license/credential is genuinely blocking the audio. Return actual output paths, artifacts, QA findings, and the final measured runtime.
