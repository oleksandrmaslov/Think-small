#!/usr/bin/env python3
"""Assemble index.html from src/head.html + src/sections/*.html + src/tail.html.
Every css/*.css and js/sections/*.js is included in filename order (= page order)."""
import glob, hashlib, os
ONLY = [x for x in os.environ.get('ONLY','').split(',') if x]
OUT = os.environ.get('OUT','index.html')
keep = lambda p: not ONLY or os.path.basename(p)[:2] in ONLY or os.path.basename(p)[:2]=='00'
root = os.path.dirname(os.path.abspath(__file__))
rd = lambda p: open(os.path.join(root, p), encoding='utf-8').read()
ls = lambda pat: sorted(os.path.relpath(p, root).replace(os.sep, '/') for p in glob.glob(os.path.join(root, pat)) if keep(p))
# Changed files get a fresh URL even when Pages or the reader caches the previous edition.
def asset(path):
    with open(os.path.join(root, path), 'rb') as f:
        return path + '?v=' + hashlib.sha256(f.read()).hexdigest()[:10]

styles = '\n'.join(f'<link rel="stylesheet" href="{asset(p)}">' for p in ls('css/*.css'))
scripts = '\n'.join(['<script src="vendor/gsap.min.js"></script>', '<script src="vendor/ScrollTrigger.min.js"></script>', '<script src="vendor/lenis.min.js"></script>', '<script src="js/main.js"></script>']
    + [f'<script src="{asset(p)}"></script>' for p in ls('js/sections/*.js')]
    + ['<script type="importmap">{"imports":{"three":"./vendor/three/build/three.module.js","three/addons/":"./vendor/three/examples/jsm/"}}</script>', '<script type="module" src="js/renderer.js"></script>'])
body = '\n'.join(f'<!-- {os.path.basename(p)} -->\n' + rd(p) for p in ls('src/sections/*.html'))
html = rd('src/head.html').replace('<!--STYLES-->', styles) + body + rd('src/tail.html').replace('<!--SCRIPTS-->', scripts)
open(os.path.join(root, OUT), 'w', encoding='utf-8').write(html)
print('built', OUT+':', len(ls('src/sections/*.html')), 'sections')
