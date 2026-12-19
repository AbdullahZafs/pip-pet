"""Draws Pip's app icon (Shehdi the bee, pixel style) -> tools/icon.png.
Then run: npm run icons   (makes every size for Mac, Windows and Linux)."""
from PIL import Image, ImageDraw
import os
G = [  # 16 x 14 pixel bee. Y yellow, B brown, K dark, W wing, w wing edge, E eye, H highlight, P blush, M mouth
 "....K......K....",
 "...K........K...",
 "ww..K......K..ww",
 "wWw.BYBYYBBYB.wWw"[:16],
 "wWWwYYBYYBYYYwWw",
 ".wWwYYYYYYYYYwW.",
 "..wYYEHYYYEHYYw.",
 "...YYEEYYYEEYY..",
 "...YPYYYYYYYPY..",
 "...YYYYMYYMYYY..",
 "...YYYYYMMYYYY..",
 "...BBYYYYYYYBB..",
 "....BBBBBBBBB...",
 ".....K.....K....",
]
COL = {'Y':'#ffc93c','B':'#6e4632','K':'#3a2620','W':'#e1f3ff','w':'#96cdf5','E':'#2b1d2e','H':'#ffffff','P':'#ff8fab','M':'#2b1d2e'}
S = 1024; img = Image.new('RGBA', (S, S), (0,0,0,0)); d = ImageDraw.Draw(img)
d.rounded_rectangle([40,40,S-40,S-40], radius=200, fill='#c9b6ff')
d.rounded_rectangle([40,40,S-40,S-160], radius=200, fill='#d9ccff')
px = 52; ox = (S - 16*px)//2; oy = (S - 14*px)//2 - 10
for y,row in enumerate(G):
    for x,ch in enumerate(row.ljust(16,'.')):
        if ch in COL: d.rectangle([ox+x*px, oy+y*px, ox+(x+1)*px-1, oy+(y+1)*px-1], fill=COL[ch])
out = os.path.join(os.path.dirname(__file__), 'icon.png'); img.save(out); print(out)
