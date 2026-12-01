"""SEO regression tests: source, preview build, and test production build."""
from pathlib import Path
from html.parser import HTMLParser
import json, subprocess, sys, tempfile
import xml.etree.ElementTree as ET
ROOT=Path(__file__).resolve().parents[1]
BASE='https://portfolio.example.invalid/'
class Head(HTMLParser):
    def __init__(self, text):
        super().__init__();self.meta={};self.links=[];self.schemas=[];self.in_schema=False;self.feed(text)
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='meta': self.meta[a.get('name') or a.get('property')]=a.get('content')
        if tag=='link': self.links.append(a)
        if tag=='script' and a.get('type')=='application/ld+json': self.in_schema=True
    def handle_data(self,data):
        if self.in_schema: self.schemas.append(json.loads(data))
    def handle_endtag(self,tag):
        if tag=='script': self.in_schema=False

def inspect(path): return Head(path.read_text())
with tempfile.TemporaryDirectory() as tmp:
    preview=Path(tmp)/'preview'; prod=Path(tmp)/'prod'
    for dest,args in [(preview,[]),(prod,['--url',BASE])]:
        subprocess.run([sys.executable,str(ROOT/'tools/build_release.py'),str(dest),*args],check=True)
    ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9'}
    urls={e.text for e in ET.parse(prod/'sitemap.xml').findall('s:url/s:loc',ns)}
    assert len(urls)==26 and BASE in urls
    assert (prod/'assets/icons/favicon-96.png').is_file()
    assert [x for x in inspect(prod/'index.html').links if x.get('rel')=='icon']==[{'rel':'icon','type':'image/png','sizes':'96x96','href':BASE+'assets/icons/favicon-96.png'}]
    assert (preview/'robots.txt').read_text().startswith('User-agent: *\nDisallow: /')
    assert not ET.parse(preview/'sitemap.xml').findall('s:url',ns)
    assert f'Sitemap: {BASE}sitemap.xml' in (prod/'robots.txt').read_text()
    for url in urls:
        filename=url.removeprefix(BASE) or 'index.html'; page=prod/filename; head=inspect(page)
        assert page.exists() and head.meta['robots']=='index, follow'
        assert [x['href'] for x in head.links if x.get('rel')=='canonical']==[url]
        assert head.meta['og:url']==url and head.meta['og:image'].startswith(BASE)
        assert len(head.meta['description'])>20
        if not filename.startswith('pt-'): assert inspect(preview/filename).meta['robots']=='noindex, follow'
        else: assert not (preview/filename).exists()
        assert head.meta['og:image:width']=='1200' and head.meta['og:image:height']=='630'
        assert (prod/head.meta['og:image'].removeprefix(BASE)).is_file()
        alt={x['hreflang']:x['href'] for x in head.links if x.get('rel')=='alternate'}
        assert set(alt)=={'en','pt','x-default'} and alt['en']==alt['x-default']
        assert alt['en'] in urls and alt['pt'] in urls and url in alt.values()
        for counterpart in (alt['en'],alt['pt']):
            ch=inspect(prod/(counterpart.removeprefix(BASE) or 'index.html'))
            assert {x['hreflang']:x['href'] for x in ch.links if x.get('rel')=='alternate'}==alt
    for fn in ('project-details.html','article.html','404.html'):
        assert 'noindex' in inspect(prod/fn).meta['robots']
    about=inspect(prod/'about.html'); person=about.schemas[0]['mainEntity']
    assert about.schemas[0]['@type']=='ProfilePage' and person['name']=='Shaquil Zurate Brito'
    assert person['alternateName']=='Shaquil Brito' and len(person['sameAs'])==4
    assert 'telephone' not in person
    assert person['@id']==BASE+'#person'
    assert inspect(prod/'index.html').schemas[0]['publisher']['@id']==person['@id']
    projects=json.loads((prod/'data/projects.json').read_text()); assert len(projects)==5
    for p in projects:
        fn=p['publicPath']; html=(prod/fn).read_text()
        assert BASE+fn in urls and f'data-content-id="{p["id"]}"' in html
        assert '<h1>'+p['name']+'</h1>' in html
        assert f'href="{fn}"' in (prod/'projects.html').read_text()
        if p.get('repositoryVisibility')=='private': assert not p.get('github')
    assert not json.loads((prod/'data/articles.json').read_text())
    assert not json.loads((prod/'data/social-links.json').read_text())['whatsapp']
    assert not (prod/'tests').exists() and not (prod/'tools').exists()
    assert 'portfolio.example.invalid' not in (ROOT/'index.html').read_text()
    pt=(prod/'pt-about.html').read_text(); assert 'data-site-language="pt"' in pt and 'href="pt-projects.html"' in pt
    assert inspect(prod/'pt-about.html').schemas[0]['mainEntity']['@id']==person['@id']
    assert 'Estudo Engenharia Informática' in pt
    assert 'data-site-language="en"' in (prod/'index.html').read_text()
    settings=json.loads((prod/'data/settings.json').read_text()); source_settings=json.loads((ROOT/'data/settings.json').read_text())
    for key in ('contactFormEndpoint','analyticsToken'): assert settings[key]==source_settings[key]
    print('PASS: 26 indexable URLs; canonical URLs, ProfilePage, social identities, static projects, preview protection, drafts and private repository exclusion')
