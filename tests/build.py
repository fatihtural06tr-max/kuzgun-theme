"""Run from repo root. Supply two existing commit IDs to prepare the CDN fragments."""
import sys,hashlib,base64,re,subprocess
from pathlib import Path
def at(ref,file):
 assert re.fullmatch('[0-9a-f]{40}',ref)
 return subprocess.check_output(['git','show',ref+':'+file])
cdn='https://cdn.jsdelivr.net/gh/fatihtural06tr-max/kuzgun-theme@'
for variant,dest in [('obsidian','theme'),('forest','forest')]:
 file=f'live/{dest}.css'
 css=Path(f'themes/{variant}.css').read_bytes()+Path('themes/layout.css').read_bytes()
 Path(file).write_bytes(css)
 if len(sys.argv)==1: continue
 assets,style=sys.argv[1:]
 assert at(style,file)==css
 root=Path('install') if dest=='theme' else Path('install/forest')
 root.mkdir(exist_ok=True,parents=True)
 digest=base64.b64encode(hashlib.sha384(css).digest()).decode()
 link=f'<link rel="stylesheet" href="{cdn}{style}/{file}" integrity="sha384-{digest}" crossorigin="anonymous" referrerpolicy="no-referrer">\n'
 (root/'stylesheet.txt').write_text(link)
 (root/'custom-css.txt').write_bytes(css)
 if dest=='theme':
  for name in ['header','footer']:
   html=Path('templates/'+name+'.html').read_text()
   for asset in re.findall('src="([^"]+)"',html):
    path='assets/identity/'+asset
    assert at(assets,path)==Path(path).read_bytes()
    html=html.replace('src="'+asset+'"','src="'+cdn+assets+'/'+path+'"')
   (root/('custom-'+name+'.html')).write_text((link if name=='header' else '')+html)
   if name=='header':(root/'local-header.html').write_text(html)
   local=html
   for asset in Path('assets/identity').glob('*'):
    mime='image/svg+xml' if asset.suffix=='.svg' else 'image/webp'
    local=local.replace(cdn+assets+'/'+asset.as_posix(),'data:'+mime+';base64,'+base64.b64encode(asset.read_bytes()).decode())
   (root/('offline-'+name+'.html')).write_text(local)
  (root/'custom-js.txt').write_bytes(b'')
 else:
  (root/'custom-header.html').write_text(link+Path('install/local-header.html').read_text())
