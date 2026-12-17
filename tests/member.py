import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium')
 t=b.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True)
 t.set_default_timeout(5000)
 url='http://127.0.0.1:9138/'
 t.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url) else r.abort())
 t.goto(url+'all');t.wait_for_selector('.DiscussionListItem-title')
 t.locator('.IndexPage-newDiscussion').first.tap()
 print('identification',t.locator('input').evaluate_all('es=>es.map(e=>e.name)'))
 t.locator('input[name=identification]').fill('Ekin')
 t.locator('input[name=password]').fill(json.loads(Path(sys.argv[1]).read_text())['Ekin'])
 t.locator('input[name=password]').press('Enter')
 t.wait_for_selector('.SessionDropdown',state='attached');t.wait_for_timeout(500)
 print('session',t.locator('.SessionDropdown').count())
 t.goto(url+'all');t.wait_for_selector('.DiscussionListItem-title')
 client=t.context.new_cdp_session(t)
 r=t.locator('.DiscussionListItem-title').first.bounding_box()
 for x in range(270,48,-18):
  client.send('Input.dispatchTouchEvent',dict(type='touchStart' if x==270 else 'touchMove',touchPoints=[dict(x=x,y=r['y']+8)]));t.wait_for_timeout(26)
 client.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]));t.wait_for_timeout(580)
 print('swipe',t.url,t.locator('.DiscussionListItem .Dropdown-menu:visible').count())
 t.screenshot(path='previews/swipe.png')
 t.goto(url+'all');t.wait_for_selector('.DiscussionListItem-title')
 print('menu',t.locator('.DiscussionListItem').first.locator('button').evaluate_all('els=>els.map(e=>[e.className,e.offsetWidth])'))
 t.locator('.IndexPage-newDiscussion').first.tap();t.wait_for_timeout(500)
 print('composer',t.locator('.Composer').count(),t.locator('.Composer').first.is_visible())
 if t.locator('.Composer').count():t.screenshot(path='previews/editor.png')
