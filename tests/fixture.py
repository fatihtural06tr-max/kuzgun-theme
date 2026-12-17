"""Run from repository root, synthetic offline snapshots only."""
import json,re
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
root=Path('preview').resolve()
with sync_playwright() as p:
 for engine in ['chromium','firefox']:
  b=p.chromium.launch(executable_path='/usr/bin/chromium') if engine=='chromium' else p.firefox.launch()
  t=b.new_page(viewport=dict(width=390,height=844),has_touch=True,device_scale_factor=2)
  t.set_default_timeout(4000)
  t.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.0.0.1:3000/') else r.abort())
  for name in ['theme','forest']:
   url=f'http://127.0.0.1:3000/{name}-ana.xhtml'
   t.goto(url);t.wait_for_selector('.TagCategory-name')
   css=Path('live/'+name+'.css').read_text()
   assert (root/(name+'.css')).read_text()==css
   math=re.findall(r'(width|font-size): ((?:min|clamp)\([^)]+\))',css)
   assert len(math)>=8 and t.evaluate("values=>values.every(pair=>CSS.supports(...pair))",math)
   t.locator('#kg-motion').check()
   assert t.evaluate("getComputedStyle(document.querySelector('#kg-live-banner'),'::before').animationName")=='none'
   for w,h in [(320,760),(390,844),(844,390),(720,450),(1440,900)]:
    t.set_viewport_size({'width':w,'height':h})
    t.wait_for_timeout(80)
    assert t.evaluate("document.documentElement.scrollWidth<=document.documentElement.clientWidth")
   t.set_viewport_size(dict(width=390,height=844))
   for sel in ['.TagCategory-description','.StatWidget-count','.TagCategory-name','.LastDiscussion-topRow','.LastDiscussion-usernameLink']:
    t.goto(url)
    e=t.locator('.SubCategory').first.locator(sel).first
    expected=url if sel in ('.TagCategory-description','.StatWidget-count') else e.evaluate("e=>e.closest('a').href")
    e.scroll_into_view_if_needed();box=e.bounding_box();t.touchscreen.tap(box['x']+box['width']/2,box['y']+box['height']/2);t.wait_for_timeout(250)
    assert t.url==expected,(sel,t.url,expected)
   for path in ['ana','liste','profil','konu','kategori','etiket']:
    t.goto(f'http://127.0.0.1:3000/{name}-{path}.xhtml');t.wait_for_selector('#kg-live-banner')
    assert t.evaluate("document.documentElement.scrollWidth<=document.documentElement.clientWidth"),path
   print(engine,b.version,name,'PASS',flush=True)
  b.close()
