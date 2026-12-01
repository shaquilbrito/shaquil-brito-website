"""Generate explicit Portuguese URLs while preserving the original English routes."""
import json, re
from html import escape
from pathlib import Path
from urllib.parse import urlsplit


def project_locale(value):
    if isinstance(value, dict):
        if set(value) == {'en', 'pt'}: return value['pt'] or value['en']
        return {k: project_locale(v) for k, v in value.items()}
    if isinstance(value, list): return [project_locale(v) for v in value]
    return value


def translate_markup(html, labels, profile):
    # Translatable leaf elements follow the same data attributes as language.js.
    def leaf(m):
        tag, attrs, body = m.groups()
        key = re.search(r'\bdata-i18n="([^"]+)"', attrs)
        field = re.search(r'\bdata-profile="([^"]+)"', attrs)
        if key and key[1] in labels: body = escape(labels[key[1]])
        elif field and isinstance(profile.get(field[1]), str): body = escape(profile[field[1]])
        return f'<{tag}{attrs}>{body}</{tag}>'
    html = re.sub(r'<([a-z][\w-]*)(\s+[^<>]*\b(?:data-i18n|data-profile)="[^"]+"[^<>]*)>([^<>]*)</\1>', leaf, html)
    def attributes(m):
        tag = m[0]
        for data, attr in [('aria','aria-label'),('alt','alt'),('placeholder','placeholder')]:
            key = re.search(r'\bdata-i18n-'+data+r'="([^"]+)"',tag)
            if key and key[1] in labels:
                replacement = attr+'="'+escape(labels[key[1]],quote=True)+'"'
                if re.search(r'\s'+attr+r'="[^"]*"',tag): tag = re.sub(r'\s'+attr+r'="[^"]*"',lambda _: ' '+replacement,tag)
                else: tag = tag[:-1]+' '+replacement+'>'
        return tag
    return re.sub(r'<[a-z][^<>]*\bdata-i18n-(?:aria|alt|placeholder)="[^"<>]+"[^<>]*>',attributes,html)


def language_pair(html, base, en_path, pt_path, lang):
    html = re.sub(r'<html lang="[^"]+"', '<html lang="'+('pt-MZ' if lang=='pt' else 'en')+'" data-site-language="'+lang+'"', html,count=1)
    alternatives = [('en',en_path),('pt',pt_path),('x-default',en_path)]
    links = ''.join(f'\n  <link rel="alternate" hreflang="{code}" href="{escape(base+path,quote=True)}">' for code,path in alternatives)
    html = html.replace('</head>',links+'\n</head>',1)
    target=(pt_path if lang=='en' else en_path) or './'
    # A real hyperlink supports no-JS navigation and is discoverable by crawlers.
    html=re.sub(r'<button type="button" class="language" id="language"[^>]*>(.*?)</button>',lambda m:f'<a class="language" id="language" href="{escape(target,quote=True)}" hreflang="{"pt" if lang=="en" else "en"}" aria-label="{"Português" if lang=="en" else "English"}">'+m[1]+'</a>',html,count=1)
    if lang=='pt': html=html.replace('<span id="language-value">EN</span>','<span id="language-value">PT</span>').replace('<span id="language-other">PT</span>','<span id="language-other">EN</span>')
    return html


def generate_localized(root, base, public, rows, profile, schema, helpers):
    # English paths remain unchanged, including the canonical home URL.
    set_head, section_replace, project_content, article_content, project_cards, article_cards, asset = helpers
    labels=json.loads((root/'locales/pt.json').read_text()); prof=project_locale(profile)
    pt_rows=project_locale(rows); files={path or 'index.html':'pt-'+(path or 'index.html') for path in public}
    localized=[]
    for path in public:
        fn=path or 'index.html'; pt_fn=files[fn]; english=(root/fn).read_text(); html=translate_markup(english,labels,prof)
        page=fn.removesuffix('.html'); typ='website'; page_schema=None; picture='assets/images/share/brand.jpg'
        if page=='index':
            description=prof['bio'];html=section_replace(html,'featured-projects',project_cards(root,[p for p in pt_rows['projects'] if p.get('featured')][:3]))
            html=section_replace(html,'featured-articles',article_cards(root,[r for r in pt_rows['articles'] if r.get('featured')][:3],labels))
            page_schema={'@context':'https://schema.org','@type':'WebSite','name':prof['name'],'url':base,'publisher':{'@id':base+'#person'}}
        elif page=='about':
            description=prof['bio'];page_schema=json.loads(json.dumps(schema));page_schema['mainEntity']['description']=description;page_schema['mainEntity']['jobTitle']=prof['role'];page_schema['mainEntity']['affiliation']['name']=prof['university']
            html=re.sub(r'(<p\b[^>]*data-profile="about"[^>]*>).*?(</p>)',lambda m:m[1]+escape(prof['about'])+m[2],html,count=1,flags=re.S)
        elif page=='projects':
            description=labels['projects.desc'];html=section_replace(html,'listing',project_cards(root,pt_rows['projects']))
        else: description=labels.get(page+'.desc',labels.get('immersive.intro'))
        if page=='journal': html=section_replace(html,'listing',article_cards(root,pt_rows['articles'],labels))
        title=labels.get('meta.'+page+'.title','')
        for kind in ('projects','articles'):
            row=next((x for x in pt_rows[kind] if x['publicPath']==fn),None)
            if row:
                title=(row['name'] if kind=='projects' else row['title'])+' | Shaquil Brito';description=row['description']
                ident='project-detail' if kind=='projects' else 'article-detail'
                body=project_content(root,row,labels) if kind=='projects' else article_content(root,row,labels)
                html=section_replace(html,ident,body)
                if kind=='projects': picture=asset(root,'assets/images/share/'+row['id']+'.jpg') or picture
                else:
                    typ='article';page_schema={'@context':'https://schema.org','@type':'Article','headline':row['title'],'description':description,'author':{'@type':'Person','@id':base+'#person','name':prof['name'],'url':base+'about.html'},'mainEntityOfPage':base+pt_fn,'image':base+picture,'inLanguage':'pt'}
                    if re.fullmatch(r'\d{4}-\d{2}-\d{2}',(row.get('date') or '')):page_schema['datePublished']=row['date']
        def rewrite(m):
            href=m[1];u=urlsplit(href)
            if not u.scheme and not u.netloc and u.path in files: return 'href="'+files[u.path]+('?' + u.query if u.query else '')+('#'+u.fragment if u.fragment else '')+'"'
            return m[0]
        html=re.sub(r'href="([^"]+)"',rewrite,html)
        html=set_head(html,title,description,base=base,path=pt_fn,picture=picture,schema=page_schema,typ=typ,lang='pt')
        (root/pt_fn).write_text(language_pair(html,base,path,pt_fn,'pt'));(root/fn).write_text(language_pair(english,base,path,pt_fn,'en'));localized.append(pt_fn)
    return localized
