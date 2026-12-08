#!/bin/bash
# Phone preview: the real hero (Playwright capture, 1440x900 @2x) with the Hanukkah loop composited exactly where the
# page draws it. Output: media/3s-hanukkah-minime-preview-v2.mp4 (one loop, 1920x1200, H.264).
# (c) 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
set -e
cd "$(dirname "$0")"
R=$(node herobg.js)            # [x, y, w, h] of .minime-vid in CSS px
read X Y W H < <(python3 -c "import json;r=json.loads('$R');print(*[round(v*2) for v in r])")
W=$((W/2*2)); H=$((H/2*2))
echo "loop rect @2x: $X $Y $W $H"
T=$(python3 -c "import glob;print(len(glob.glob('out/*.png'))/24)")   # one full loop
ffmpeg -v error -y -loop 1 -framerate 24 -i herobg.png -stream_loop 1 -framerate 24 -i out/%04d.png \
  -filter_complex "[1:v]scale=${W}:${H}:flags=lanczos,format=rgba[m];[0:v][m]overlay=${X}:${Y}:shortest=1,scale=1920:1200:flags=lanczos,format=yuv420p" \
  -t $T -r 24 -c:v libx264 -profile:v high -crf 18 -preset slow -movflags +faststart -an ../../../../../media/3s-hanukkah-minime-preview-v2.mp4
ls -la ../../../../../media/3s-hanukkah-minime-preview-v2.mp4
