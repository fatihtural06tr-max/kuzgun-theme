from playwright.sync_api import sync_playwright
from pathlib import Path
import json,sys
base='http://127.0.0.1:9138/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium')
 for w in [390,1440]:
  t=b.new_page(viewport=dict(width=w,height=844),is_mobile=w<600,has_touch=w<600)
  t.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
  t.goto(base);t.wait_for_selector('.SubCategory')
  t.add_script_tag(path=sys.argv[1])
  for theme in ['theme','forest']:
   t.evaluate("""css=>{document.querySelector('link[href="/theme.css"]')?.remove();document.querySelector('#testCss')?.remove(); const s=document.createElement('style');s.id='testCss';s.textContent=css;document.head.append(s)}""", Path('live/'+theme+'.css').read_text())
   t.wait_for_timeout(200)
   v=t.evaluate("""async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})).violations.map(x=>[x.id,x.impact,x.nodes.length,x.nodes.slice(0,3).map(n=>[n.target,n.failureSummary.slice(0,220)])])""")
   print(json.dumps([w,theme,v]),flush=True)
