"""Turn public/Ashutosh-Bhattarai-CV.pdf into the transparent page masks used by the site's PDF view.
Needs: poppler (pdftoppm) and Pillow.   Run from the repo root:  python3 scripts/make-cv-masks.py
"""
import subprocess, glob, os
from PIL import Image
os.makedirs('public/cv', exist_ok=True)
subprocess.run(['pdftoppm', '-r', '150', '-png', 'public/Ashutosh-Bhattarai-CV.pdf', '/tmp/cvpg'], check=True)
for i, f in enumerate(sorted(glob.glob('/tmp/cvpg-*.png')), 1):
    g = Image.open(f).convert('L')
    g = g.resize((1000, round(g.height * 1000 / g.width)), Image.LANCZOS)
    a = g.point(lambda v: 255 - v)  # ink -> opaque, paper -> transparent
    Image.merge('RGBA', (Image.new('L', g.size, 0),) * 3 + (a,)).save(f'public/cv/page-{i}.webp', quality=60, alpha_quality=70, method=6)
    print('wrote public/cv/page-%d.webp' % i)
# note: the page height is assumed to be ~1.294 x width (US Letter); update the aspect-ratio in global.css for other sizes
