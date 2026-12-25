#!/bin/sh
# يجهّز نسخة البيع: out/my-muscle.zip
set -e; cd "$(dirname "$0")/.."; rm -rf out/my-muscle out/my-muscle.zip; mkdir -p out/my-muscle; cp -r app/. out/my-muscle/; cp OWNER-GUIDE.md out/my-muscle/README.md
cd out && zip -qr my-muscle.zip my-muscle && ls -la my-muscle.zip
