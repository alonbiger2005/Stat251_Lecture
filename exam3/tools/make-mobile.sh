#!/usr/bin/env bash
# 720p mobile variant (H.264 + AAC, chapters + soft English subtitles).
set -euo pipefail
cd "$(dirname "$0")/.."
ffmpeg -y -hide_banner -loglevel error -i out/STAT251_Exam3_Complete_Explainer.mp4 -i out/STAT251_Exam3_Captions.srt \
  -map 0:v -map 0:a -map 1:s -map_chapters 0 -map_metadata 0 \
  -vf "scale=1280:720:flags=lanczos,format=yuv420p" -c:v libx264 -preset medium -crf 27 -maxrate 1000k -bufsize 2000k -profile:v high \
  -c:a aac -b:a 80k -ac 1 -ar 44100 -c:s mov_text -metadata:s:s:0 language=eng -movflags +faststart \
  out/STAT251_Exam3_Mobile_720p.mp4
ls -la out/STAT251_Exam3_Mobile_720p.mp4
