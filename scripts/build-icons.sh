#!/bin/sh
# Rebuilds the app icons from the SVG logo (needs rsvg-convert).
set -e
cd "$(dirname "$0")/.."
rsvg-convert -w 192 -h 192 public/logo.svg -o public/icon-192.png
rsvg-convert -w 512 -h 512 public/logo.svg -o public/icon-512.png
rsvg-convert -w 512 -h 512 scripts/maskable.svg -o public/icon-maskable-512.png
rsvg-convert -w 180 -h 180 scripts/maskable.svg -o public/apple-touch-icon.png
