"""Local synthetic posts only. Pass a private test-credentials JSON from outside the repository."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json,sys
base="http://127.0.0.1:9137"
keys=json.loads(Path(sys.argv[1]).read_text())
path='/d/9-deneme-kosullari'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium')
 for user in ['guest','Deniz','Bora','Ekin']:
  t=b.new_page();t.set_default_timeout(6500)
  t.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base+'/') else r.abort())
  if user!='guest':
   t.goto(base+'/all',wait_until='domcontentloaded')
   t.locator('.item-logIn button').first.click()
   t.locator('input[name=identification]').fill(user)
   t.locator('input[name=password]').fill(keys[user]);t.locator('input[name=password]').press('Enter')
   t.wait_for_selector('.SessionDropdown')
  r=t.goto(base+path,wait_until='domcontentloaded')
  t.wait_for_selector('.Post-body');t.wait_for_timeout(350)
  def indicators(text):return [m in text for m in ('KGL01','KGB02','KGR03')]
  def report(action,ok,**extra):
   print(json.dumps(dict(user=user,test=action,result='PASS' if ok else 'FAIL',**extra)),flush=True)
  expect=[user!='guest',user=='Deniz',user=='Deniz']
  editor=t.evaluate("app.store.getById('posts','11').data.attributes.canEdit")
  for channel,raw in [('HTML',r.text()),('DOM',t.locator('.Post-body').first.inner_text()),('state',t.evaluate("JSON.stringify(app.store.getById('posts','11')?.data?.attributes || {})"))]:
   result=indicators(raw);report(channel,result==([True,True,True] if editor and channel!='DOM' else expect),editor=editor)
  report('text',t.locator('.Post-body ornek').count()==0 and 'Türkçe' in t.locator('.Post-body').first.inner_text())
  for endpoint in ['/api/posts/11','/api/tags/12']:
   resp=t.request.get(base+endpoint,max_redirects=0)
   if 'posts' in endpoint:report('post',resp.status==200 and indicators(resp.text())==([True,True,True] if editor else expect),status=resp.status)
   else:report('restricted',resp.status in (403,404),status=resp.status)
  resp=t.request.post(base+'/api/posts',data={},max_redirects=0)
  report('missing csrf',resp.status in (400,401,403,419),status=resp.status)
  if user=='Bora':
   btn=t.locator('.Post .item-like button').first
   if btn.count():
    for state in [True,False]:
     btn.click();t.wait_for_timeout(550)
     report('immediate '+str(state),indicators(t.locator('.Post-body').first.inner_text())==[True,state,False]);t.reload();t.wait_for_selector('.Post-body');t.wait_for_timeout(300)
     report('like '+str(state),indicators(t.locator('.Post-body').first.inner_text())==[True,state,False])
  if user!='guest':
   t.locator('.SessionDropdown button').first.click()
   if t.locator('.item-logOut button').count():
    t.locator('.item-logOut button').first.click();t.wait_for_selector('.item-logIn button')
    report('logout',not any(indicators(t.request.get(base+'/api/posts/11').text())))
  t.close()
