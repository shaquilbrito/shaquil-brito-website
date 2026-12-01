"""Generate crawlable HTML and production metadata for the static portfolio.
No URL is invented: indexing is enabled only by build_release.py --url.
"""
import json, re
from html import escape, unescape
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree.ElementTree import Element, SubElement, ElementTree, register_namespace

PUBLIC_PAGES = ('index', 'about', 'projects', 'journal', 'labs', 'resume', 'contact', 'immersive')

def read(root, name):
    return json.loads((root / name).read_text())

def esc(value):
    return escape(str(value or ''), quote=True)

def local(value):
    return value.get('en', '') if isinstance(value, dict) else value or ''

def https(value):
    u = urlsplit(value or '')
    return value if u.scheme == 'https' and u.hostname and not u.username and not u.password else ''

def asset(root, value):
    if isinstance(value, str) and re.fullmatch(r'assets/[\w./ -]+', value) and '..' not in value.split('/') and (root / value).is_file():
        return value
    return ''

def script(value):
    return '<script type="application/ld+json">' + json.dumps(value, ensure_ascii=False).replace('<', '\\u003c') + '</script>'

def set_head(html, title, description, *, base=None, path=None, picture=None, schema=None, typ='website', lang='en'):
    html = re.sub(r'<title>.*?</title>', lambda _: '<title>'+esc(title)+'</title>', html, count=1, flags=re.S)
    for key, val in [('name="description"',description), ('property="og:title"',title), ('property="og:description"',description), ('property="og:type"',typ), ('name="robots"','index, follow' if base and path is not None else 'noindex, follow')]:
        replacement = f'<meta {key} content="{esc(val)}">'
        html = re.sub(r'<meta '+key+r' content="[^"]*">', lambda _:replacement, html, count=1)
    html = re.sub(r'\s*<script type="application/ld\+json">.*?</script>', '', html, flags=re.S)
    html = re.sub(r'\s*<link rel="canonical"[^>]*>|\s*<meta (?:property="og:(?:url|image(?::(?:alt|width|height|type))?|site_name|locale)"|name="twitter:(?:card|title|description|image)")[^>]*>', '', html)
    head = [f'<meta property="og:locale" content="{"pt_MZ" if lang=="pt" else "en_US"}">', '<meta property="og:site_name" content="Shaquil Brito">', '<meta name="twitter:card" content="summary_large_image">', f'<meta name="twitter:title" content="{esc(title)}">', f'<meta name="twitter:description" content="{esc(description)}">']
    if base and path is not None:
        # Use a square PNG in production for Google Search favicon compatibility.
        html = re.sub(r'<link rel="icon"[^>]*>', lambda _: '<link rel="icon" type="image/png" sizes="96x96" href="'+esc(base+'assets/icons/favicon-96.png')+'">', html, count=1)
        url = base + path
        head += [f'<link rel="canonical" href="{esc(url)}">', f'<meta property="og:url" content="{esc(url)}">']
        if picture:
            head += [f'<meta property="og:image" content="{esc(base + picture)}">', f'<meta name="twitter:image" content="{esc(base + picture)}">', f'<meta property="og:image:alt" content="{esc(title)}">']
            if picture.startswith('assets/images/share/'):
                head += ['<meta property="og:image:width" content="1200">','<meta property="og:image:height" content="630">','<meta property="og:image:type" content="image/jpeg">']
    if schema:
        head.append(script(schema))
    return html.replace('</head>', '\n  '+'\n  '.join(head)+'\n</head>', 1)

def section_replace(html, id_, body):
    # Only empty placeholder elements or our generated fallback are targeted.
    pattern = r'(<(?:div|section|article)\b[^>]*\bid="'+re.escape(id_)+r'"[^>]*>)(?:<!-- SEO START -->.*?<!-- SEO END -->)?(</(?:div|section|article)>)'
    return re.sub(pattern, lambda m:m[1]+'<!-- SEO START -->'+body+'<!-- SEO END -->'+m[2], html, count=1, flags=re.S)

def paragraph(value):
    return '<p>'+esc(local(value))+'</p>'

def project_content(root, row, labels):
    out = ['<a class="text-link" href="projects.html">← '+esc(labels['backprojects'])+'</a>', '<p class="eyebrow">'+esc(local(row['category']))+'</p>', '<h1>'+esc(row['name'])+'</h1>', paragraph(row['details']), '<p class="status">'+esc(labels['status.'+row['status']])+'</p>']
    if row.get('date'): out.append(paragraph(row['date']))
    img = asset(root,row.get('image'))
    if img: out.append(f'<img class="detail-hero" src="{esc(img)}" alt="{esc(local(row.get("imageAlt")) or labels["projectAlt"])}" width="800" height="480" decoding="async">')
    if row.get('technologies'): out.append('<div class="tag-row">'+''.join('<span class="tag">'+esc(x)+'</span>' for x in row['technologies'])+'</div>')
    if row.get('team'): out.append(paragraph(labels['team']+': '+local(row['team'])))
    for key in ('origin','problem','solution','contribution','workflow','features','currentState','challenges','lessons','future'):
        v=row.get(key)
        if not v: continue
        out.append('<h2>'+esc(labels[key])+'</h2>')
        out.append('<ul>'+''.join('<li>'+esc(local(x))+'</li>' for x in v)+'</ul>' if isinstance(v,list) else paragraph(v))
    for key,label in [('github','source'),('demo','demo')]:
        if key=='github' and row.get('repositoryVisibility')=='private': continue
        url=https(row.get(key))
        if url: out.append(f'<p><a class="text-link" href="{esc(url)}" rel="noopener noreferrer">{esc(labels[label])} ↗</a></p>')
    return ''.join(out)

def article_content(root,row,labels):
    out=['<a class="text-link" href="journal.html">← '+esc(labels['backjournal'])+'</a>','<h1>'+esc(local(row['title']))+'</h1>',paragraph(row['description'])]
    for b in row['content']:
        text=esc(local(b.get('text')))
        if b['type']=='image':
            img=asset(root,b.get('src'))
            if img: out.append(f'<img src="{esc(img)}" alt="{esc(local(b.get("alt")))}" loading="lazy">')
        elif b['type']=='code': out.append('<pre><code>'+text+'</code></pre>')
        else:
            tag='h2' if b['type']=='heading' else 'p'
            out.append(f'<{tag}>{text}</{tag}>')
    return ''.join(out)

def project_cards(root, rows):
    out=[]
    for r in rows:
        img=asset(root,r['image'])
        image=f'<img src="{esc(img)}" alt="{esc(local(r.get("imageAlt")) or r["name"])}" width="800" height="480" loading="lazy">' if img else ''
        href=esc(r['publicPath'])
        out.append(f'<article class="project-card"><a href="{href}">{image}</a><div class="card-body"><h3><a href="{href}">{esc(r["name"])}</a></h3>{paragraph(r["description"])}</div></article>')
    return ''.join(out)

def article_cards(root, rows, labels):
    out=[]
    for r in rows:
        img=asset(root,r.get('image'))
        picture=f'<img src="{esc(img)}" alt="{esc(local(r.get("imageAlt")) or labels["articleAlt"])}" width="800" height="480" loading="lazy">' if img else ''
        title=esc(local(r['title'])); href=esc(r['publicPath'])
        out.append(f'<article class="article-row">{picture}<div><h3><a href="{href}">{title}</a></h3>{paragraph(r["description"])}</div><a class="text-link" href="{href}">{esc(labels["read"])} ↗</a></article>')
    return ''.join(out)

def generate(root: Path, base=None):
    profile=read(root,'data/profile.json'); social=read(root,'data/social-links.json'); labels=read(root,'locales/en.json')
    full_name='Shaquil Zurate Brito'; name=profile['name']; photo=asset(root,profile['portrait']); bio=local(profile['bio'])
    same_as=[https(social.get(k)) for k in ('github','linkedin','instagram','facebook') if https(social.get(k))]
    person={'@type':'Person','name':full_name,'alternateName':name,'description':bio,'jobTitle':local(profile['role']),'homeLocation':{'@type':'City','name':'Maputo','containedInPlace':{'@type':'Country','name':'Mozambique'}},'affiliation':{'@type':'CollegeOrUniversity','name':local(profile['university'])},'sameAs':same_as}
    if base:
        person.update({'@id':base+'#person','url':base,'image':base+photo})
    schema={'@context':'https://schema.org','@type':'ProfilePage','mainEntity':person}
    public=[]
    all_rows={}
    for kind in ('projects','articles'):
        file=root/'data'/f'{kind}.json'; rows=read(root,f'data/{kind}.json'); visible=[]
        for r in rows:
            if r.get('published') is not True:
                r.pop('publicPath',None)
                continue
            if not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*',r['id']): raise ValueError('Invalid content slug')
            r['publicPath']=('project-' if kind=='projects' else 'article-')+r['id']+'.html'
            visible.append(r)
        file.write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
        all_rows[kind]=visible
    # Remove stale generated pages if a project/article becomes a draft again.
    current={r['publicPath'] for rows in all_rows.values() for r in rows}
    for old in [*root.glob('project-*.html'),*root.glob('article-*.html')]:
        if old.name not in current and old.name!='project-details.html' and 'data-content-id=' in old.read_text(): old.unlink()
    for kind,rows in all_rows.items():
        template=(root/('project-details.html' if kind=='projects' else 'article.html')).read_text()
        for r in rows:
            filename=r['publicPath']; ident='project-detail' if kind=='projects' else 'article-detail'; attr='data-content-id'
            title=r['name'] if kind=='projects' else local(r['title']); description=local(r['description']); body=project_content(root,r,labels) if kind=='projects' else article_content(root,r,labels)
            html=section_replace(template,ident,body).replace(f'id="{ident}"',f'id="{ident}" {attr}="{esc(r["id"])}"',1)
            picture=asset(root,'assets/images/share/'+r['id']+'.jpg') or 'assets/images/share/brand.jpg'
            article_schema=None
            if kind=='articles' and base:
                article_schema={'@context':'https://schema.org','@type':'Article','headline':title,'description':description,'author':{'@type':'Person','@id':base+'#person','name':name,'url':base+'about.html'},'mainEntityOfPage':base+filename,'image':base+picture,'inLanguage':'en'}
                if re.fullmatch(r'\d{4}-\d{2}-\d{2}',(r.get('date') or '')):article_schema['datePublished']=r['date']
            html=set_head(html,title+' | Shaquil Brito',description,base=base,path=filename,picture=picture,schema=article_schema,typ='website' if kind=='projects' else 'article')
            (root/filename).write_text(html); public.append(filename)
    cards=project_cards(root,all_rows['projects']); featured=project_cards(root,[r for r in all_rows['projects'] if r.get('featured')][:3])
    socials=''.join(f'<a href="{esc(social[k])}" rel="noopener noreferrer">{label} ↗</a>' for k,label in [('github','GitHub'),('linkedin','LinkedIn'),('instagram','Instagram'),('facebook','Facebook')] if https(social.get(k)))
    for page in PUBLIC_PAGES:
        file=root/f'{page}.html'; html=file.read_text()
        title=unescape(re.search(r'<title>(.*?)</title>',html).group(1)); description=unescape(re.search(r'<meta name="description" content="([^"]*)">',html).group(1))
        if page=='index':
            title='Shaquil Brito | Computer Engineering & Software Development'
            description='Shaquil Zurate Brito, Computer Engineering student at Eduardo Mondlane University in Maputo, Mozambique. Explore Python, Django and software projects.'
            html=section_replace(html,'featured-projects',featured)
            html=section_replace(html,'featured-articles',article_cards(root,[r for r in all_rows['articles'] if r.get('featured')][:3],labels))
        if page=='about':
            title='About Shaquil Zurate Brito | Computer Engineering Student'; description=bio
            html=re.sub(r'(<p\b[^>]*data-profile="about"[^>]*>).*?(</p>)',lambda m:m[1]+esc(local(profile['about']))+m[2],html,count=1,flags=re.S)
        if page=='projects': html=section_replace(html,'listing',cards)
        if page=='journal': html=section_replace(html,'listing',article_cards(root,all_rows['articles'],labels))
        # Preserve the existing JS-controlled social layout, but provide crawlable links.
        html=re.sub(r'(<div\b[^>]*\bdata-social(?:="[^"]*")?[^>]*>)(?:<!-- SEO START -->.*?<!-- SEO END -->)?(</div>)',lambda m:m[1]+'<!-- SEO START -->'+socials+'<!-- SEO END -->'+m[2],html,flags=re.S)
        path='' if page=='index' else page+'.html'
        html=set_head(html,title,description,base=base,path=path,picture='assets/images/share/brand.jpg',schema=schema if page=='about' else ({'@context':'https://schema.org','@type':'WebSite','name':name,'url':base,'publisher':{'@id':base+'#person'}} if page=='index' and base else None))
        file.write_text(html);public.append(path)
    if base:
        from seo_localized import generate_localized
        public += generate_localized(root,base,public,all_rows,profile,schema,(set_head,section_replace,project_content,article_content,project_cards,article_cards,asset))
        ns='http://www.sitemaps.org/schemas/sitemap/0.9';register_namespace('',ns);xml=Element('{'+ns+'}urlset')
        for path in sorted(public): SubElement(SubElement(xml,'{'+ns+'}url'),'{'+ns+'}loc').text=base+path
        ElementTree(xml).write(root/'sitemap.xml',encoding='utf-8',xml_declaration=True)
        (root/'robots.txt').write_text(f'User-agent: *\nAllow: /\nSitemap: {base}sitemap.xml\n')
    return public

if __name__=='__main__':
    generate(Path(__file__).resolve().parents[1])
