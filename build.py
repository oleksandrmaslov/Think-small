#!/usr/bin/env python3
"""Assemble index.html (Russian), en.html and de.html from src/head.html + src/sections/*.html + src/tail.html.
Every css/*.css and js/sections/*.js is included in filename order (= page order).
Translations live in i18n/strings.json: "html" maps each Russian text node or attribute (whitespace
collapsed) to its English and German text; "js" maps strings that scripts pass through TS.t()."""
import glob, hashlib, html as H, json, os, re, sys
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

LANGS = [('ru', 'index.html', 'Rus'), ('en', 'en.html', 'Eng'), ('de', 'de.html', 'Deu')]
styles = '\n'.join(f'<link rel="stylesheet" href="{asset(p)}">' for p in ls('css/*.css'))
scripts = '\n'.join(['<script src="vendor/gsap.min.js"></script>', '<script src="vendor/ScrollTrigger.min.js"></script>', '<script src="vendor/lenis.min.js"></script>', '<!--DICT-->', f'<script src="{asset("js/main.js")}"></script>']
    + [f'<script src="{asset(p)}"></script>' for p in ls('js/sections/*.js')]
    + ['<script type="importmap">{"imports":{"three":"./vendor/three/build/three.module.js","three/addons/":"./vendor/three/examples/jsm/"}}</script>', '<script type="module" src="js/renderer.js"></script>'])
body = '\n'.join(f'<!-- {os.path.basename(p)} -->\n' + rd(p) for p in ls('src/sections/*.html'))
page = rd('src/head.html').replace('<!--STYLES-->', styles) + body + rd('src/tail.html').replace('<!--SCRIPTS-->', scripts)
page = page.replace('<!--ALTERNATES-->', '\n'.join(f'<link rel="alternate" hreflang="{l}" href="{f if f != "index.html" else "./"}">' for l, f, _ in LANGS))

strings = json.load(open(os.path.join(root, 'i18n/strings.json'), encoding='utf-8'))
norm = lambda s: ' '.join(H.unescape(s).split())
CY = re.compile('[А-Яа-яЁё]')

def translate(src, lang):
    table = strings['html']
    missing = set()
    def text(m):
        raw = m.group(0)
        key = norm(raw)
        if not key or not CY.search(key): return raw
        if key not in table: missing.add(key); return raw
        lead, trail = raw[:len(raw) - len(raw.lstrip())], raw[len(raw.rstrip()):]
        return lead + H.escape(table[key][lang], quote=False) + trail
    def attr(m):
        key = norm(m.group(2))
        if not CY.search(key) or m.group(1) == 'aria-label' and key == 'Язык / Language': return m.group(0)
        if key not in table: missing.add(key); return m.group(0)
        return f'{m.group(1)}="{H.escape(table[key][lang])}"'
    parts = re.split(r'(<script\b.*?</script>|<style\b.*?</style>|<!--.*?-->)', src, flags=re.S)
    for i in range(0, len(parts), 2):
        p = re.sub(r'(?<=>)[^<]+(?=<)', text, parts[i])
        parts[i] = re.sub(r'\b(alt|aria-label|data-title|data-year|content|title|placeholder)="([^"]*)"', attr, p)
    out = ''.join(parts)
    out = re.sub(r'<title>([^<]*)</title>', lambda m: '<title>' + H.escape(table.get(norm(m.group(1)), {lang: m.group(1)})[lang], quote=False) + '</title>', out)
    if missing: sys.exit(f'{lang}: no translation for ' + ' | '.join(sorted(missing)))
    return out

for lang, name, label in LANGS:
    if OUT != 'index.html' and lang != 'ru': continue
    switch = ''.join(f'<a href="{f if f != "index.html" else "./"}" hreflang="{l}" lang="{l}"' + (' aria-current="true"' if l == lang else '') + f'>{lab}</a>' for l, f, lab in LANGS)
    out = page.replace('<!--LANGS-->', switch)
    if lang == 'ru':
        out = out.replace('<!--DICT-->\n', '')
    else:
        out = translate(out, lang).replace('<html lang="ru">', f'<html lang="{lang}">')
        d = {k: v[lang] for k, v in strings['js'].items()}
        out = out.replace('<!--DICT-->', '<script>window.TS_LANG=' + json.dumps(lang) + ';window.TS_DICT=' + json.dumps(d, ensure_ascii=False) + '</script>')
    target = OUT if lang == 'ru' else name
    open(os.path.join(root, target), 'w', encoding='utf-8').write(out)
    print('built', target + ':', len(ls('src/sections/*.html')), 'sections')
