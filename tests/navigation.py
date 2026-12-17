"""Only a local, synthetic Flarum installation. No write operations."""
import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
base='http://127.0.0.1:'+('9137' if 'v1' in sys.argv else '9138')
out=[]
with sync_playwright() as p:
 engine='firefox' if 'firefox' in sys.argv else 'chromium'
 browser=p.firefox.launch() if engine=='firefox' else p.chromium.launch(executable_path='/usr/bin/chromium')
 for touch in ([False,True] if engine=='chromium' else [False]):
  page=browser.new_page(viewport=dict(width=390 if touch else 1440,height=860),has_touch=touch,**({'is_mobile':True} if touch else {}))
  page.set_default_timeout(5000)
  page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base+'/') else r.abort())
  page.add_init_script("""window.kgPaths=[];window.kgHistory=[];
  for (let k of ['pushState','replaceState']) {
    let original=history[k];
    history[k]=function(...args){let ret=original.apply(this,args);kgHistory.push([k,location.href]);return ret}
  }addEventListener('click',e=>{window.kgPaths=e.composedPath().filter(e=>e.localName==='a').map(a=>a.pathname)},true)""")
  def check(name,ok,**info):
   row=dict(case=name,result='PASS' if ok else ('N/A' if ok is None else 'FAIL'),touch=touch,browser=browser.version,**info)
   print(json.dumps(row,ensure_ascii=False),flush=True);out.append(row)
  def visit(path,selector):
   page.goto(base+path,wait_until='domcontentloaded');page.wait_for_selector(selector);page.wait_for_timeout(200)
  for path,root,selectors in [
   ('/','.SubCategory',['.TagCategory-description','.StatWidget-count','.TagCategory-icon','.LastDiscussion-bottomRow time','.TagCategory-name','.LastDiscussion-topRow','.LastDiscussion-usernameLink','.LastDiscussion-avatar','space']),
   ('/all','.DiscussionListItem',['.DiscussionListItem-title','.item-terminalPost','.item-excerpt','.DiscussionListItem-author-avatar','space'])]:
   for selector in selectors:
    try:
     visit(path,root)
     box=page.locator(root).first
     hit=box.locator(selector).first if selector!='space' else box
     if not hit.count() or not hit.is_visible():
      check(selector,None);out[-1]['result']='N/A';continue
     hit.scroll_into_view_if_needed()
     rect=hit.bounding_box() or hit.evaluate("e=>{let r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect().toJSON()}")
     page.evaluate('window.kgHistory=[]')
     x=rect['x']+(4 if selector=='space' else rect['width']/2);y=rect['y']+rect['height']/2
     expected=page.url if selector in ['space','.TagCategory-description','.StatWidget-count','.TagCategory-icon','.LastDiscussion-bottomRow time','.item-terminalPost','.item-excerpt'] else hit.evaluate("e=>e.closest('a').href")
     changes=[]
     def observe(frame):
      if frame==page.main_frame:changes.append(frame.url)
     page.on('framenavigated',observe)
     before=page.url
     if touch:page.touchscreen.tap(x,y)
     else:page.mouse.click(x,y)
     page.wait_for_timeout(530)
     page.remove_listener('framenavigated',observe)
     history=page.evaluate('kgHistory')
     pushes=[url for action,url in history if action=='pushState']
     actual=page.url
     normalized=expected.endswith('/2') and actual==expected[:-2] and page.locator('.PostStream-item[data-number="2"]').count()>0
     check(path+' '+selector,(actual==expected or normalized) and pushes==([] if before==expected else [expected]),history=history,expected=expected,observed=page.url,changes=changes,path=page.evaluate("window.kgPaths"))
    except Exception as exc:check(selector,False,error=str(exc)[:100])
  visit('/','.SubCategory')
  for selector in ['.SubCategory a.TagCategory-content','.LastDiscussion','.LastDiscussion-usernameLink']:
   visit('/','.SubCategory')
   a=page.locator(selector).first
   expected=a.evaluate('e=>e.href')
   page.evaluate('window.kgHistory=[]');a.focus();page.keyboard.press('Shift+Tab');page.keyboard.press('Tab')
   focused=a.evaluate("e=>e===document.activeElement")
   page.keyboard.press('Enter');page.wait_for_timeout(500)
   check('Tab/Enter '+selector,focused and page.evaluate("kgHistory.filter(a=>a[0]==='pushState').map(a=>a[1])")==[expected] and (page.url==expected or (page.url+'/2'==expected and page.locator('.PostStream-item[data-number=\"2\"]').count()>0)),expected=expected,observed=page.url)
  if not touch:
   visit('/','.SubCategory')
   a=page.locator('.LastDiscussion').first
   try:
    with page.context.expect_page(timeout=3500) as pop:a.locator('.LastDiscussion-topRow').click(modifiers=['Control'])
    pop.value.wait_for_load_state('domcontentloaded')
    check('Ctrl',pop.value.url==a.evaluate('e=>e.href') and page.url==base+'/')
    pop.value.close()
   except Exception:check('Ctrl',False)
  page.close()
