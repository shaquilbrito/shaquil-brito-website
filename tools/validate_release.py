"""Check the generated artifact before deployment; no network or dependencies."""
import argparse, json, xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote

class Page(HTMLParser):
    def __init__(self, path):
        super().__init__(); self.ids=set(); self.refs=[]; self.alts={}; self.canon=[]; self.meta={}; self.language=None; self.feed(path.read_text())
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if 'id' in a:
            assert a['id'] not in self.ids, f'Duplicate ID: {a["id"]}'
            self.ids.add(a['id'])
        for key in ('href','src'):
            if a.get(key): self.refs.append(a[key])
        if tag=='html': self.language=a.get('data-site-language')
        if tag=='meta': self.meta[a.get('name') or a.get('property')]=a.get('content')
        if tag=='link' and a.get('rel')=='canonical': self.canon.append(a['href'])
        if tag=='link' and a.get('rel')=='alternate': self.alts[a['hreflang']]=a['href']

def validate(root, base):
    urls={n.text for n in ET.parse(root/'sitemap.xml').getroot().iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')}
    assert urls and base in urls and base+'pt-index.html' in urls
    pages={p.name:Page(p) for p in root.glob('*.html')}
    def filename(url):
        assert url.startswith(base),url
        return url[len(base):] or 'index.html'
    for url in urls:
        page=pages[filename(url)]
        assert page.canon==[url] and page.meta['robots']=='index, follow',url
        assert page.language in ('en','pt'),url
        assert page.alts.keys()=={'en','pt','x-default'} and page.alts[page.language]==url and page.alts['x-default']==page.alts['en'],url
        for alt in page.alts.values():
            assert alt in urls and pages[filename(alt)].alts==page.alts,alt
        img=page.meta['og:image']; assert img.startswith(base) and (root/filename(img)).is_file(),img
    for fn,page in pages.items():
        for ref in page.refs:
            u=urlsplit(ref)
            if ref.startswith(base): name=unquote(u.path.removeprefix(urlsplit(base).path))
            elif not u.scheme and not u.netloc: name=unquote(u.path)
            else: continue
            if name: assert (root/name).exists(),(fn,ref)
            if u.fragment and not name: assert u.fragment in page.ids,(fn,ref)
    for kind in ('projects','articles'):
        rows=json.loads((root/'data'/f'{kind}.json').read_text())
        assert all(r['published'] is True for r in rows)
        assert all(not r.get('github') for r in rows if r.get('repositoryVisibility')=='private')
    assert not (root/'tests').exists() and not (root/'tools').exists()
    print(f'PASS: {len(urls)} public URLs, reciprocal language metadata, unique IDs, local links, share images and publication privacy')

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('directory',type=Path);p.add_argument('--url',required=True);a=p.parse_args();validate(a.directory,a.url.rstrip('/')+'/')
