from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path('preview')
labels={'old':'LIVE 1.7','obsidian':'Obsidian','forest':'Forest'}
def trio(img,alt,marked=False):
 cards=''
 for key,title in labels.items():
  p=Path('previews')/key/'390'/(img+'.png')
  dest=root/(key+'-'+p.name);dest.write_bytes(p.read_bytes())
  cards+=f'<figure><figcaption>{title}</figcaption><a href="{dest.name}"><img src="{dest.name}" width="390" alt="{title} · {alt}"></a>'
  if marked:cards+=f'<b style="top:{85 if key=="old" else 90}px">1</b><b style="top:{331 if key=="old" else 228}px">2</b>'
  cards+='</figure>'
 return f'<div>{cards}</div>'
html='''<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>KUZGUN · Sürüm karşılaştırması</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;padding:24px;max-width:1266px;background:#111315;color:#eee;font:15px/1.5 system-ui}
a{color:inherit}h1{font:700 30px Georgia,serif;letter-spacing:.06em;margin:12px 0}p{color:#c5cad1;margin:6px 0 15px}
div{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
figure{margin:0;position:relative}img{max-width:100%;height:auto;display:block}figcaption{padding:9px 0;color:#e8e9ea;font-weight:600;border-top:1px solid #666}
b{position:absolute;right:10px;background:#f1e0b7;color:#18191a;width:26px;height:26px;border-radius:50%;text-align:center;line-height:26px;box-shadow:0 0 0 2px #111}summary{cursor:pointer;font-size:18px;padding:12px 0}
@media(max-width:1100px){b{display:none}}@media(max-width:750px){body{padding:12px}div{grid-template-columns:1fr}figure{max-width:390px;margin:auto}}
</style><a href="index.html">← Hareketli önizleme</a><h1>KUZGUN · Mobil karşılaştırma</h1>
<p>Flarum 2.0.2 · 390 px · Sentetik içerik · Chromium · Sabit kareler</p>
<section><p>1. Bayrak ve amblem aynı akışta. 2. İlk grup 279 px yerine 176 px’de başlıyor. Karşılama alanı kaldırıldı.</p>'''
html+=trio('ust','Ana sayfa',True)
html+='''<h2>Sayfa sonu</h2><p>Son bileşenle alt bilgi arasındaki boşluk 24 px’den 12 px’e, alt bilgi 378 px’den 316 px’e indi.</p>'''+trio('footer','Alt bilgi')+'</section>'
for key,label in [('ana','Ana sayfanın tamamı'),('kategori','Kategori'),('liste','Tüm konular'),('konu','Konu içi'),('profil','Profil'),('etiket','Etiketler')]:
 html+='<details><summary>'+label+'</summary>'+trio(key,label)+'</details>'
(root/'karsilastir.html').write_text(html+'</html>')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium')
 t=b.new_page(viewport=dict(width=1266,height=1630));t.goto('http://127.0.0.1:3000/karsilastir.html')
 t.screenshot(path='previews/karsilastir.png',clip=dict(x=0,y=0,width=1266,height=1595))
