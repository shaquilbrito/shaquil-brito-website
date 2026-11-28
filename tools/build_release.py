"""Create a clean static deployment copy; never modify the development source."""
import argparse, json, shutil
from pathlib import Path
from urllib.parse import urlsplit
from seo import generate
from build_css import bundle
ROOT=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('destination',type=Path)
p.add_argument('--url',help='Confirmed final HTTPS website URL; enables indexing of public pages')
a=p.parse_args(); dest=a.destination.resolve()
if dest.exists() or dest==ROOT or ROOT in dest.parents: p.error('Use a new destination outside the source folder.')
if a.url:
 u=urlsplit(a.url)
 if u.scheme!='https' or not u.hostname or u.username or u.password or u.query or u.fragment or any(c.isspace() for c in a.url) or any(c in a.url for c in '<>"\''): p.error('Provide the real HTTPS website URL without query or fragment.')
 base=a.url.rstrip('/')+'/'
else: base=None
# Only runtime resources, not documentation, tests, source archives or Git metadata.
dest.mkdir(parents=True)
for name in ['assets','css','js','data','locales']:
 shutil.copytree(ROOT/name,dest/name,ignore=shutil.ignore_patterns('README.md','.DS_Store','Thumbs.db','__pycache__'))
(dest/'css/main.css').write_text(bundle(ROOT))
for file in [*ROOT.glob('*.html'),ROOT/'favicon.svg',ROOT/'.nojekyll',ROOT/'robots.txt',ROOT/'sitemap.xml']:
 if file.suffix=='.html' and 'data-content-id=' in file.read_text(): continue
 shutil.copy2(file,dest/file.name)

# Include valid IndexNow verification files.
for file in ROOT.glob("*.txt"):
    if file.stem.isascii() and 8 <= len(file.stem) <= 128:
        if all(c.isalnum() or c == "-" for c in file.stem):
            if file.read_text(encoding="utf-8").strip() == file.stem:
                shutil.copy2(file, dest / file.name)

for name in ['projects','articles']:
 file=dest/'data'/f'{name}.json'; rows=json.loads(file.read_text()); published=[r for r in rows if r.get('published') is True]
 for row in published:
  if row.get('repositoryVisibility')=='private': row['github']=''
 file.write_text(json.dumps(published,ensure_ascii=False,indent=2)+'\n')
 # Remove unreferenced draft cover images if they are not shared with a published item.
 public_images={r.get('image') for r in published}
 for r in rows:
  image=r.get('image','')
  if not r.get('published') and image and image not in public_images:
   path=(dest/image).resolve()
   if dest/'assets' in path.parents and path.is_file(): path.unlink()
file=dest/'data/settings.json'; settings=json.loads(file.read_text());settings.update(showDrafts=False,showArticleDrafts=False);file.write_text(json.dumps(settings,indent=2)+'\n')
if base:
 file=dest/'data/profile.json'; profile=json.loads(file.read_text());profile['domain']=base;file.write_text(json.dumps(profile,ensure_ascii=False,indent=2)+'\n')
 # Absolute base keeps the custom 404 functional on deeply nested missing paths.
 file=dest/'404.html'; file.write_text(file.read_text().replace('<head>','<head>\n  <base href="'+base+'">',1))
generate(dest, base)
print(f'Created {dest}. Review personal data, photos, links, CV and content before uploading. No deployment performed.')
