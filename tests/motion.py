from playwright.sync_api import sync_playwright
from pathlib import Path
import time,json
url='http://127.0.0.1:9138/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium')
 c=b.new_context(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True,record_video_dir='previews/video',record_video_size=dict(width=390,height=844))
 t=c.new_page()
 t.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url) else r.abort())
 t.goto(url);t.wait_for_selector('.TagCategory-name')
 js="""()=>{let style=(s,p)=>getComputedStyle(document.querySelector(s),p),
 info=(s,p)=>{let x=style(s,p);return [x.animationName,x.animationDuration,x.animationPlayState,x.zIndex,x.pointerEvents,x.transform]};
 return {height:document.querySelector('#kg-live-banner').offsetHeight,visible:document.visibilityState,quotes:[...document.querySelectorAll('.kg-live-quotes span')].map(x=>+getComputedStyle(x).opacity),banner:info('#kg-live-banner','::before'),category:info('.ParentCategory>.TagCategory-content','::before'),flag:info('.kg-flag','::after')}}"""
 start=time.monotonic();data=[]
 for i in range(66):
  t.wait_for_timeout(max(0,(start+i*.5-time.monotonic())*1000))
  row=t.evaluate(js);row['time']=round(time.monotonic()-start,3);data.append(row)
  if i in [0,9,18,30,43,58]:t.screenshot(path=f'previews/video/t{i}.png')
 t.locator('#kg-motion').check();data.append(dict(paused=t.evaluate(js)))
 t.locator('#kg-motion').uncheck();t.emulate_media(reduced_motion='reduce');data.append(dict(reduced=t.evaluate(js)))
 t.screenshot(path='previews/video/reduced.png')
 Path('docs/evidence/motion.json').write_text(json.dumps(data,indent=1))
 vid=t.video;c.close();vid.save_as('previews/motion.webm');vid.delete()
 print(set(x['height'] for x in data[:-2]),data[-2:])
