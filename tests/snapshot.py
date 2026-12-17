"""Export public, synthetic views only. No client state or server scripts."""
from pathlib import Path
import shutil,sys,re,json
from urllib.parse import urlsplit
from xml.etree import ElementTree as ET
from playwright.sync_api import sync_playwright
from visual import routes,base
dest=Path('preview');dest.mkdir(exist_ok=True)
v2=Path(sys.argv[1])
assets=v2/'public/assets'
shutil.copy(assets/'forum.css',dest)
shutil.copytree(assets/'fonts',dest/'fonts',dirs_exist_ok=True)
for f in Path('assets/identity').glob('*'):shutil.copy(f,dest)
for f in Path('live').glob('*.css'):shutil.copy(f,dest)
rights=[*v2.glob('vendor/flarum/*/LICENSE*'),*v2.glob('vendor/fof/*/LICENSE*')]
(dest/'licenses.txt').write_text('\n'.join(f.parent.name+'\n'+f.read_text(errors='replace') for f in rights)+Path(sys.argv[2]).read_text())
paths={url:key for key,(url,_) in routes.items()}
paths['/all?sort=newest']='yeni';paths['/all?sort=latest']='son'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium')
 t=b.new_page(viewport=dict(width=1440,height=950),locale='tr-TR')
 t.set_default_timeout(5500)
 t.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base+'/') else r.abort())
 t.goto(base);t.wait_for_selector('.SubCategory')
 for link in t.locator('.TagCategory a[href]').evaluate_all("aa=>aa.map(a=>a.getAttribute('href'))"):
  if link.startswith('/d/'):link=re.sub(r'/[0-9]+$','',link)
  if link.startswith(('/t/','/u/','/d/')) and link not in paths:paths[link]='sayfa'+str(len(paths))
 for url,key in paths.items():
  try:
   t.goto(base+url,wait_until='domcontentloaded')
   t.wait_for_selector(routes.get(key,('','.Page'))[1]);t.wait_for_timeout(700)
   fragment=t.evaluate("""mapping=>{
   let root=document.createElement('div');
   for(let e of document.querySelectorAll('#kg-live-banner,#app,#kg-live-footer'))root.append(e.cloneNode(true));
   root.querySelectorAll('script,style,form,iframe,object,embed,link,meta,noscript,#modal,#alerts,.App-composer,.LoadingIndicator').forEach(e=>e.remove());
   root.querySelectorAll('*').forEach(e=>{
    for(let a of [...e.attributes])if(/^on|^data-(?!number$)|^nonce|^value$|^action$|^formaction$/i.test(a.name))e.removeAttribute(a.name);
    if(e.hasAttribute('src')){if(e.closest('#kg-live-banner,#kg-live-footer'))e.setAttribute('src',e.src.split('/').pop());else e.removeAttribute('src')}
    if(e.hasAttribute('href')){
     const href=e.getAttribute('href');
     if(href.startsWith('#')||href.startsWith('https://www.instagram.com/'))return;
     let path=e.pathname+e.search;
     if(path.startsWith('/d/'))path=path.replace(/\\/[0-9]+$/,'');
     if(mapping[path])e.setAttribute('href','KGVIEW-'+mapping[path]+'.xhtml');
     else e.removeAttribute('href');
    }
    if(e.matches('button,input:not(#kg-motion)')){e.disabled=true;e.title='Salt okunur önizleme'}
   });
   return Array.from(root.childNodes,x=>new XMLSerializer().serializeToString(x)).join('');
   }""",paths)
   assert not re.search(r'(127\.0\.0\.1|csrf|token|@example|sessionId|<script)',fragment,re.I)
   for name in ['theme','forest']:
    xml=f'''<html xmlns="http://www.w3.org/1999/xhtml" lang="tr" class="guest-user" data-theme="dark" data-colored-header="false"><head><title>KUZGUN · Örnek sayfa</title><meta name="viewport" content="width=device-width,initial-scale=1"/><link rel="stylesheet" href="forum.css"/><link rel="stylesheet" href="{name}.css"/></head><body class="no-touch">{fragment.replace('KGVIEW',name)}</body></html>'''
    ET.fromstring(xml)
    (dest/f'{name}-{key}.xhtml').write_text('\n'.join(line.rstrip() for line in xml.splitlines()))
   print(key,'OK',flush=True)
  except Exception as exc:print(key,type(exc).__name__,str(exc)[:80],flush=True)
