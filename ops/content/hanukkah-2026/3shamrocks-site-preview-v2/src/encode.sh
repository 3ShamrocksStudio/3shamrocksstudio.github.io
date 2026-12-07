#!/bin/bash
# Encode the v2 Hanukkah Mini-me loop into the same file set as v1 (alpha webm, phone webm, iPhone stacked-alpha mp4,
# animated webp for desktop Safari, poster). (c) 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
set -e
cd "$(dirname "$0")"
D=..
FF="ffmpeg -v error -y -framerate 24 -i out/%04d.png"
$FF -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 45 -row-mt 1 -auto-alt-ref 0 -an -metadata:s:v:0 alpha_mode=1 $D/minime-hanukkah.webm
$FF -vf scale=540:832:flags=lanczos -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 46 -row-mt 1 -auto-alt-ref 0 -an -metadata:s:v:0 alpha_mode=1 $D/minime-hanukkah-m.webm
# iPhone: colour on top, alpha matte below (the page composites them into a canvas)
$FF -framerate 24 -i out/%04d.png -filter_complex "[0:v]format=rgba,scale=540:832:flags=lanczos,format=rgb24[c];[1:v]scale=540:832:flags=lanczos,format=rgba,alphaextract,format=gray,format=rgb24[m];[c][m]vstack,format=yuv420p" \
  -c:v libx264 -profile:v high -level 4.0 -crf 28 -preset slow -movflags +faststart -an $D/minime-hanukkah-ios.mp4
# desktop Safari: animated webp (12 fps, phone size to keep the file down)
$FF -vf fps=12,scale=540:832:flags=lanczos -c:v libwebp_anim -lossless 0 -quality 50 -compression_level 6 -loop 0 -an $D/minime-hanukkah.webp
ffmpeg -v error -y -i out/0000.png -c:v libwebp -quality 85 $D/minime-hanukkah-poster.webp
ls -la $D/minime-hanukkah*
