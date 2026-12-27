#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p ../renders
node render.mjs | ffmpeg -loglevel error -y \
  -f rawvideo -pixel_format rgba -video_size 1280x720 -framerate 30 -i - \
  -i media/song.m4a -map 0:v -map 1:a -vf format=yuv420p \
  -c:v libx264 -threads 5 -preset veryfast -crf 15 -c:a aac -b:a 192k \
  -movflags +faststart "${1:-../renders/World-Remember-Us-Duet.mp4}"
