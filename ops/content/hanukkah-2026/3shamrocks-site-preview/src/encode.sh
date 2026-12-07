#!/bin/bash
# Encode the Hanukkah Mini-me loop into the same file set as assets/studio/s9 (alpha webm, phone webm,
# iPhone stacked-alpha mp4, animated webp for desktop Safari, poster). (c) 2026 3Shamrocks Studio (Dave Markovich).
set -e
cd "$(dirname "$0")"
D=..
FF="ffmpeg -v error -y -framerate 24 -i out/%04d.png"
$FF -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 43 -row-mt 1 -auto-alt-ref 0 -an -metadata:s:v:0 alpha_mode=1 $D/minime-hanukkah.webm
$FF -vf scale=360:690:flags=lanczos -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 45 -row-mt 1 -auto-alt-ref 0 -an -metadata:s:v:0 alpha_mode=1 $D/minime-hanukkah-m.webm
# iPhone: colour on top, alpha matte below (the page composites them into a canvas)
# (two separate reads of the frames: a split would let the colour branch strip the alpha from both)
$FF -framerate 24 -i out/%04d.png -filter_complex "[0:v]format=rgba,scale=360:690:flags=lanczos,format=rgb24[c];[1:v]scale=360:690:flags=lanczos,format=rgba,alphaextract,format=gray,format=rgb24[m];[c][m]vstack,format=yuv420p" \
  -c:v libx264 -profile:v main -level 3.1 -crf 27 -preset slow -movflags +faststart -an $D/minime-hanukkah-ios.mp4
# desktop Safari: animated webp
$FF -vf fps=12 -c:v libwebp_anim -lossless 0 -quality 55 -compression_level 6 -loop 0 -an $D/minime-hanukkah.webp
ffmpeg -v error -y -i out/0000.png -c:v libwebp -quality 85 $D/minime-hanukkah-poster.webp
ls -la $D/minime-hanukkah*
