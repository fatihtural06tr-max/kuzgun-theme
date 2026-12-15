"""Offline CSS layout smoke test. Synthetic markup, not a real Flarum session."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parents[1]
css=(root/'dist/unified/forum.css').read_text()
header=(root/'src/unified/header.html').read_text()
footer=(root/'src/unified/footer.html').read_text()
base='''*{box-sizing:border-box}body{margin:0}a{color:var(--k-link)}button,input,textarea{font:inherit;color:inherit;background:var(--control-bg);border:1px solid var(--k-line);padding:8px}ul{list-style:none;margin:0;padding:0}.container,.Page-container{width:min(100%,1240px);margin:auto;padding:12px}.App-header{background:var(--k-surface)}.Header-controls{display:flex;flex-wrap:wrap;gap:12px;align-items:center}.Header-controls a{padding:8px}.TagCategory-alignStart,.TagCategory-alignEnd,.TagCategory-stats{display:flex;align-items:center}.Page-content{min-width:0}.Avatar{border-radius:50%;display:block;width:64px;height:64px;background:#526e86;color:white;text-align:center;line-height:64px}.PostUser-name{margin:0}.PostUser-name a{text-decoration:none}.Post-header ul{display:flex;gap:10px;align-items:center}.Post-main{min-width:0}.Post-side{display:none}.UserCard-badges{padding:0}.TextEditor-toolbar{display:flex;gap:3px}.TextEditor-controls{list-style:none;margin:0;padding:0}.TextEditor-editor{display:block;width:100%;height:150px}.Composer{padding:10px}.DiscussionListItem-content{display:block}.Post-body p{margin:12px 0}.Post-body a{overflow-wrap:anywhere}.Page-container h1{font-size:20px}.Post-side .Avatar{flex:none}.TagCategory-name{display:block}.StatWidget-label{display:block}.TagCategory-content a{text-decoration:none}'''
nav='<header class="App-header"><div class="container Header-controls"><a href="/">Ana Sayfa</a><a href="/all">Yeni Mesajlar</a><a href="/tags">Kategoriler</a><button>Ara</button></div></header>'
feed='<section class="kz-feed"><header><h2>Son Aktiviteler</h2><button>↻</button></header><nav>'+''.join(f'<button aria-pressed="{str(i==0).lower()}">{t}</button>' for i,t in enumerate(['Yeni Mesajlar','Yeni Konular','Popüler','Yanıtsız']))+'</nav>'+''.join(f'<a class="kz-row" href="/d/{i}"><strong>{t}</strong><span>Siber Güvenlik · Bugün · 3 yanıt</span></a>' for i,t in enumerate(['KUZGUN forum kuralları','Ağ güvenliğine giriş','Linux log analizi ve savunma']))+'</section>'
def cat(title,desc):
 return f'<li class="SubCategory"><div class="TagCategory-content"><div class="TagCategory-alignStart"><div class="TagCategory-icon">◆</div><div class="TagCategory-main"><a href="/t/test" class="TagCategory-name">{title}</a><p class="TagCategory-description">{desc}</p></div></div><div class="TagCategory-alignEnd"><div class="TagCategory-stats"><div class="StatWidget">12<span class="StatWidget-label">Konu</span></div><div class="StatWidget">34<span class="StatWidget-label">Mesaj</span></div></div><div class="TagCategory-lastDiscussion"><div class="LastDiscussion"><div class="LastDiscussion-content"><a class="LastDiscussion-topRow" href="/d/1">Son konu başlığı</a><div class="LastDiscussion-bottomRow">Bugün · Üye</div></div></div></div></div></div></li>'
category=''.join(f'<li class="ParentCategory"><div class="TagCategory-content"><div class="TagCategory-alignStart"><a class="TagCategory-name" href="/t/test">{g}</a></div></div><ul class="TagCategory-subTagList">{cat(a,b)}{cat(c,d)}</ul></li>' for g,a,b,c,d in [('TEŞKİLAT','Duyurular','Resmî forum duyuruları.','Forum hakkında','Kurallar ve öneriler.'),('SİBER GÜVENLİK','Blue Team','Savunma ve olay müdahalesi.','Akademi','Eğitim ve teknik araştırmalar.')])
home=f'<div class="Page CategoriesPage"><div class="Page-container"><div class="Page-content"><h1>Forumlar</h1>{feed}<ul class="TagCategoryList">{category}</ul></div></div></div>'
rank='<span class="kz-insignia"><picture><img src="https://cdn.jsdelivr.net/gh/fatihtural06tr-max/kuzgun-theme@x/assets/optimized/ranks/member/basbug.webp" alt="Başbuğ"></picture><small>12 konu · 34 mesaj</small></span>'
post=f'<div class="PostStream-item"><article class="CommentPost"><div class="Post-container"><div class="Post-side"><span class="Avatar Post-avatar">K</span>{rank}<button class="side-test">Ek araç</button></div><div class="Post-main"><header class="Post-header"><ul><li class="item-user"><div class="PostUser"><h3 class="PostUser-name"><a href="/u/test">Kuzgun</a></h3>{rank}</div></li><li>15 Aralık 2026</li></ul></header><div class="Post-body"><p>Örnek gönderi. Bu metin yalnız yerel tasarım ve taşma testi içindir.</p><blockquote>Alıntı alanı</blockquote><pre>very_long_example_0123456789012345678901234567890123456789012345678901234567890123456789</pre></div><aside class="Post-actions"><ul><li><button>Beğen</button></li><li><button>Yanıtla</button></li><li><button>•••</button></li></ul></aside><footer class="Post-footer">İmza alanı</footer></div></div></article></div>'
thread=f'<div class="Page DiscussionPage"><div class="Page-container"><div class="Page-content"><h1>Linux log analizi ve savunma</h1><div class="PostStream">{post*2}</div><div class="ReplyPlaceholder"><button>Yanıt yaz</button></div></div></div></div>'
profile=f'<div class="Page UserPage"><div class="UserCard UserHero"><div class="container"><div class="UserCard-profile"><div class="UserCard-avatar"><span class="Avatar">K</span></div><div class="UserCard-content"><h2 class="UserCard-identity">ÇokUzunKullanıcıAdıKuzgun</h2><ul class="UserCard-info"><li class="item-bio">Siber güvenlik ve teknik araştırma. Örnek biyografi.</li><li>{rank}</li></ul></div><div class="UserCard-controls"><button>Takip</button></div></div></div></div><div class="Page-container">Profil gönderileri</div></div>'
editor='<div class="Page"><div class="Page-container"><div class="App-composer"><div class="Composer visible"><div class="ComposerBody-header"><input class="DiscussionComposer-title" placeholder="Konu başlığı"><p class="kz-count">15 / 120</p></div><div class="TextEditor"><textarea class="TextEditor-editor">Örnek taslak</textarea><ul class="TextEditor-controls"><li><div class="TextEditor-toolbar">'+''.join(f'<button class="Button">{x}</button>' for x in ['B','I','U','Alıntı','Kod','Bağlantı','Resim','Dosya','Anket'])+'</div></li><li><button>Gönder</button></li></ul></div></div></div></div></div>'
settings='<div class="Page SettingsPage"><div class="Page-container"><h1>Bildirim ayarları</h1><table class="NotificationGrid"><thead><tr><th>Bildirim</th><th>Web</th><th>E-posta</th></tr></thead><tbody>'+''.join(f'<tr><td>{s}</td><td><input type="checkbox"></td><td><input type="checkbox"></td></tr>' for s in ['Birisi konuma yanıt verdiğinde','Takip ettiğim konu güncellendiğinde','Özel mesaj bildirimi'])+'</tbody></table></div></div>'
mobile='<nav aria-label="Mobil gezinme"><a href="/">Ana Sayfa</a><a href="/all">Yeni Mesajlar</a><button>Ara</button><a href="/notifications">Bildirimler</a><a href="/u/test">Profil</a></nav>'
footer=footer.replace('<div id="kz-mobile"></div>','<div id="kz-mobile">'+mobile+'</div>')
qa=root/'qa';qa.mkdir(exist_ok=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/usr/bin/chromium'),args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':390,'height':850})
 def intercept(route):
  url=route.request.url
  if '/assets/optimized/' in url:
   p=root/'assets/optimized'/url.split('/assets/optimized/')[1]
   if p.is_file():return route.fulfill(path=p)
  route.abort()
 page.route('**/*',intercept)
 checks=0
 for screen,html in [('home',home),('thread',thread),('profile',profile),('editor',editor),('settings',settings)]:
  for width in [320,360,390,412,768,1024,1280,1440]:
   page.set_viewport_size({'width':width,'height':850})
   page.set_content('<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>'+base+css+'</style><body>'+header+'<div id="app" class="App">'+nav+'<main id="content">'+html+'</main></div>'+footer+'</body></html>')
   page.wait_for_timeout(50)
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (screen,width,page.evaluate('document.documentElement.scrollWidth'))
   assert page.locator('#kz-mobile nav').is_visible()==(width<768 and screen!='editor'),(screen,width,'mobile')
   if screen=='thread' and width>=992: assert page.locator('.side-test').first.is_visible()
   if screen=='home':
    a=page.locator('.SubCategory .TagCategory-name').first
    assert a.evaluate('(e)=>{let r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}') or a.evaluate('(e)=>e.getBoundingClientRect().y>innerHeight'),(screen,width,'hit')
   if width in (390,1280):page.screenshot(path=qa/f'{screen}-{width}.png',full_page=True)
   checks+=1
 browser.close()
 print(f'{checks} synthetic layout combinations passed; 10 screenshots.')
