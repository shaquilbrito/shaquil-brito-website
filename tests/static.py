"""Optional standard-library static checks: python3 tests/static.py."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
import json
import xml.etree.ElementTree as ET
ROOT=Path(__file__).resolve().parents[1]
class Page(HTMLParser):
    def __init__(self):
        super().__init__();self.ids=set();self.refs=[];self.keys=[]
    def handle_starttag(self,tag,attrs):
        attrs=dict(attrs)
        if 'id' in attrs:
            assert attrs['id'] not in self.ids, f"Duplicate ID: {attrs['id']}"
            self.ids.add(attrs['id'])
        self.refs.extend(attrs[x] for x in ('src','href') if x in attrs and attrs[x])
        self.keys.extend(attrs[x] for x in ('data-i18n','data-i18n-aria','data-i18n-alt','data-i18n-placeholder') if x in attrs)
en=json.loads((ROOT/'locales/en.json').read_text());pt=json.loads((ROOT/'locales/pt.json').read_text())
assert en.keys()==pt.keys(), 'Translation key mismatch'
for p in ROOT.rglob('*.json'):json.loads(p.read_text())
for p in ROOT.rglob('*.svg'):ET.parse(p)
ET.parse(ROOT/'sitemap.xml')
for p in ROOT.glob('*.html'):
    page=Page();page.feed(p.read_text())
    for key in page.keys:assert key in en,(p,key)
    for ref in page.refs:
        u=urlsplit(ref)
        if not u.scheme and u.path:assert (p.parent/u.path).exists(),(p,ref)
        if not u.scheme and not u.path and u.fragment:assert u.fragment in page.ids,(p,ref)
    print('PASS:',p.name)
for file in ['projects','articles']:
    rows=json.loads((ROOT/f'data/{file}.json').read_text())
    assert len({r['id'] for r in rows})==len(rows)
    for r in rows:assert (ROOT/r['image']).is_file(),r['image']
print(f'PASS: JSON, SVG, sitemap, asset paths, IDs and {len(en)} bilingual keys')

# v1.1 bilingual content checks
for row in json.loads((ROOT/'data/skills.json').read_text()):
    assert row['status'] in en, row
    for value in [row['category'], *row['items']]:
        if isinstance(value,dict): assert set(value)=={'en','pt'} and all(value.values()),value
for row in json.loads((ROOT/'data/projects.json').read_text()):
    assert 'status.'+row['status'] in en,row['id']
print('PASS: bilingual skill tags and project status labels')

# v1.7.2: timeline data and local photograph paths.
for item in json.loads((ROOT/'data/timeline.json').read_text()):
    if item.get('image'):
        assert (ROOT/item['image']).is_file(), item['image']
        assert 'immersive.journey.'+item['caption'] in en
print('PASS: timeline image paths and captions')

# v1.9.1: single stylesheet and responsive image assets.
import subprocess,sys
subprocess.run([sys.executable,str(ROOT/'tools/build_css.py'),'--check'],check=True)
for p in ROOT.glob('*.html'):
    html=p.read_text(); assert html.count('rel="stylesheet"')==1,p
    assert 'css/main.css?v=1.9.2' in html and 'js/main.js?v=1.9.2' in html,p
    assert 'src="js/preflight.js"' not in html,p
for w in (360,480,720):
    assert (ROOT/f'assets/images/profile/portrait-{w}.webp').stat().st_size < (ROOT/'assets/images/profile/portrait-real.webp').stat().st_size
print('PASS: CSS bundle freshness, cache versions and smaller responsive portraits')

for p in ROOT.glob("*.html"):
    assert 'rel="modulepreload" href="js/main.js?v=1.9.2"' in p.read_text(), p
print("PASS: early main-module discovery")
