#!/bin/sh
# Renders the README artwork into docs/ (needs Google Chrome). Run from the repo root.
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
P="file://$(cd "$(dirname "$0")" && pwd)/press.html"
for v in banner:640 story:600 pets:640 styles:520; do
  name=${v%%:*}; h=${v##*:}
  "$CH" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files --force-prefers-reduced-motion \
    --force-device-scale-factor=2 --window-size=1280,$h --virtual-time-budget=3000 --screenshot="docs/$name.png" "$P?view=$name" >/dev/null 2>&1
done
python3 - <<'PY'
from PIL import Image, ImageChops
for n in ['story','pets','styles']:
    im=Image.open(f'docs/{n}.png').convert('RGB');bg=Image.new('RGB',im.size,(245,245,247))
    box=ImageChops.difference(im,bg).getbbox()
    if box: im.crop((0,0,im.width,min(im.height,box[3]+96))).save(f'docs/{n}.png',optimize=True)
Image.open('docs/banner.png').convert('RGB').save('docs/banner.png',optimize=True)
PY
