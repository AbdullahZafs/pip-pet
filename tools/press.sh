#!/bin/sh
# Renders the README artwork into docs/ (needs Google Chrome + Python Pillow). Run from the repo root.
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
B="file://$(cd "$(dirname "$0")" && pwd)/board.html"
shot(){ "$CH" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files --force-prefers-reduced-motion \
  --force-device-scale-factor=2 --window-size=$2 --virtual-time-budget=6000 --default-background-color=00000000 --screenshot="docs/$1.png" "$B?view=$1" >/dev/null 2>&1; }
shot board 1280,1120; shot chips 1280,720; shot studio 1280,720; shot win 420,90; shot mac 420,90
python3 - <<'PY'
from PIL import Image
paper=(243,238,229)
for n in ['board','chips','studio']:
    im=Image.open(f'docs/{n}.png').convert('RGB')
    # trim the empty paper at the bottom
    px=im.load();h=im.height
    while h>10 and all(px[x,h-1]==paper for x in range(0,im.width,7)):h-=1
    im.crop((0,0,im.width,min(im.height,h+56))).save(f'docs/{n}.png',optimize=True)
for n in ['win','mac']:
    im=Image.open(f'docs/{n}.png');bb=im.getbbox();im.crop(bb).save(f'docs/btn-{n}.png',optimize=True)
import os;[os.remove(f'docs/{n}.png') for n in ['win','mac']]
PY
