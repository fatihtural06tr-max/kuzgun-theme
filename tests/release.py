from playwright.sync_api import sync_playwright
from pathlib import Path
import hashlib,json,re
def read(f):return Path('install/'+f).read_text()
old='949f84dd871718bb39da7210af3411481cf1814a'
rollback=Path('install/rollback');rollback.mkdir(exist_ok=True)
for x in ['header','footer']:
 f=f'custom-{x}.html'
 (rollback/f).write_text(read('live-css/'+f).replace('@kuzgun-live','@'+old))
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium')
 ctx=b.new_context(java_script_enabled=False,viewport=dict(width=390,height=844))
 for case in ['obsidian','reload','forest','old','rollback','offline','missing','mime','badSRI']:
  t=ctx.new_page();res=[];blocked=[]
  pref={'forest':'forest/','old':'rollback/','offline':'offline-'}.get(case,'')
  header=read(pref+('header.html' if case=='offline' else 'custom-header.html'))
  footer=read({'old':'rollback/custom-footer.html','offline':'offline-footer.html'}.get(case,'custom-footer.html'))
  if case=='offline':header='<style>'+read('custom-css.txt')+'</style>'+header
  if case=='badSRI':header=header.replace('sha384-7','sha384-8')
  def route(r):
   url=r.request.url
   if not url.startswith('https://cdn.jsdelivr.net/gh/fatihtural06tr-max/kuzgun-theme@'):blocked.append(url.split(':')[0]);return r.abort()
   if url.endswith('.css') and case=='missing':return r.abort()
   if url.endswith('.css') and case=='mime':return r.fulfill(content_type='text/plain',headers={'X-Content-Type-Options':'nosniff','Access-Control-Allow-Origin':'*'},body=Path('live/theme.css').read_bytes())
   r.continue_()
  if case in ['missing','mime','badSRI']:t.route('**/*',route)
  t.on('response',lambda r:res.append(r))
  html='<!doctype html><html lang="tr"><meta charset="utf-8"><title>Yalıtılmış test</title><body>'+header+'<main><label>Parola<input type="password"></label><p role="alert">Güvenlik bildirimi</p></main>'+footer+'</body></html>'
  t.set_content(html);t.locator('footer').scroll_into_view_if_needed();t.wait_for_timeout(600)
  val=t.evaluate("""()=>[getComputedStyle(document.body).getPropertyValue('--kg-base').trim(),Array.from(document.images,i=>i.naturalWidth),[...document.styleSheets].map(s=>s.href)]""")
  checks=[]
  for r in res:
   if r.url.endswith('.css') and case in ['obsidian','forest','rollback','reload']:
    checks.append(r.body()==Path('live/'+r.url.split('/')[-1]).read_bytes() and r.headers.get('access-control-allow-origin')=='*')
  expected='' if case in ['missing','badSRI','mime','old'] else '#0d1110' if case=='forest' else '#101112'
  ok=val[0]==expected and all(val[1]) and all(checks) and not blocked and t.locator('[role=alert]').is_visible() and t.locator('input[type=password]').is_visible()
  print(json.dumps(dict(case=case,result='PASS' if ok else 'FAIL',style=val,bytesAndCORS=checks,network=[[r.status,r.headers.get('content-type')] for r in res])),flush=True)
  t.close()
