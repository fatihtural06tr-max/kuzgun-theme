"""Deterministic captures on a synthetic Flarum 2 instance, see tests/README.md."""
import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from collections import Counter
base='http://127.0.0.1:9138'
routes={'ana':('/','.SubCategory'),'kategori':('/t/duyurular','.DiscussionListItem-title'),'liste':('/all','.DiscussionListItem-title'),'konu':('/d/8-kuzgun-forumuna-hos-geldiniz','.Post-body'),'profil':('/u/Deniz','.UserCard'),'etiket':('/tags','.TagTile')}
widths=(320,360,375,390,412,430,768,1024,1280,1440)
test=Path(__file__).resolve().parent
out=Path('previews')
measure="""()=>{let r={},sels={banner:'#kg-live-banner',hero:'.WelcomeHero',footer:'#kg-live-footer',logo:'.kg-live-footer-logo',columns:'.kg-live-footer-grid',bottom:'.kg-live-footer-bottom',widget:'.FofWidgets-Widget:last-child',content:'#content',title:'.LastDiscussion-topRow',category:'.SubCategory>.TagCategory-content'};
 for(let [k,s] of Object.entries(sels)){let e=document.querySelector(s);if(!e)continue;let b=e.getBoundingClientRect();r[k]=[b.y,b.height,b.width,getComputedStyle(e).color,getComputedStyle(e).backgroundColor]}
 r.gap=r.widget?r.footer[0]-r.widget[0]-r.widget[1]:null;
 r.overflow=document.documentElement.scrollWidth-document.documentElement.clientWidth;
 r.load=performance.getEntriesByType("navigation")[0].loadEventEnd;r.cls=window.cls;r.requests=performance.getEntriesByType('resource').length;return r}"""
def capture(b,theme,w):
 mobile=w<=430
 t=b.new_page(viewport=dict(width=w,height=844 if mobile else 960),has_touch=mobile,is_mobile=mobile,reduced_motion='reduce',color_scheme='dark',locale='tr-TR')
 t.set_default_timeout(8500)
 t.add_init_script("window.cls=0;new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)window.cls+=e.value})).observe({type:'layout-shift',buffered:true})")
 def handler(r):
  if not r.request.url.startswith(base+'/'):return r.abort()
  if r.request.url.endswith('/theme.css') and theme!='old':
   return r.fulfill(content_type='text/css',body=Path('live/'+('theme' if theme=='obsidian' else theme)+'.css').read_bytes())
  r.continue_()
 t.route('**/*',handler)
 errors=[];t.on('pageerror',lambda e:errors.append(type(e).__name__))
 target=out/theme/str(w);target.mkdir(parents=True,exist_ok=True)
 for key,(url,selector) in routes.items():
  if w not in [390,1440] and key!='ana':continue
  try:
   t.goto(base+url,wait_until='domcontentloaded');t.wait_for_selector(selector);t.evaluate('document.fonts.ready')
   t.evaluate("scrollTo(0,document.body.scrollHeight)");t.wait_for_timeout(340);t.evaluate("scrollTo(0,0)");t.wait_for_timeout(420)
   t.screenshot(path=target/(key+'.png'),full_page=True,animations='disabled')
   row=t.evaluate(measure)
   print(json.dumps(dict(theme=theme,width=w,page=key,errors=errors.copy(),result='PASS' if row['overflow']<=0 and not errors else 'FAIL',**row)),flush=True)
   if key=='ana':
    t.screenshot(path=target/'ust.png')
    t.locator('#kg-live-footer').screenshot(path=target/'footer.png')
    if theme!='old' and w in [390,1440]:
     t.add_style_tag(content="""#kg-live-banner .kg-flag-row{order:2}#kg-live-banner .kg-live-main{display:contents}#kg-live-banner .kg-live-heading{order:1}#kg-live-banner .kg-live-quotes{order:3;margin-top:0}#kg-live-banner .kg-live-emblem{left:max(15px,50% - 245px);top:45%}""")
     t.locator('#kg-live-banner').screenshot(path=target/'orta-bayrak.png')
  except Exception as ex:print(json.dumps(dict(theme=theme,width=w,page=key,result='FAIL',error=str(ex)[:100])),flush=True)
 t.close()
if __name__=='__main__':
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/chromium')
  for theme in sys.argv[1:] or ['obsidian','forest']:
   for w in widths if theme!='old' else (390,1440):capture(b,theme,w)
