from run import *
from playwright.sync_api import expect
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for member in [False,True]:
  p=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
  req,err=setup(p,'new',member)
  p.goto(origin+'/');p.wait_for_timeout(600)
  def click(sel):
   o=p.locator(sel).first
   o.scroll_into_view_if_needed()
   assert o.evaluate('e=>{let r=e.getBoundingClientRect();return r.width>0 && r.height>0 && document.elementsFromPoint(r.x+r.width/2,r.y+r.height/2).includes(e)}'),sel
   o.tap();p.wait_for_timeout(450)
  print('nav',p.locator('#kz-mobile').inner_text())
  if not member:
   assert not p.locator('#kz-mobile a[href^="/u/"]').count()
   click('#kz-mobile button:has-text("Giriş")');snap(p,'login')
   p.goto(origin+'/');p.wait_for_timeout(600)
   click('#kz-mobile button:has-text("Ara")');snap(p,'search')
   assert p.locator('#modal input').count()>=1
   p.close();continue
  for i in range(1,5):
   click('.kz-feed nav button:nth-child('+str(i)+')')
   p.wait_for_selector('.kz-row')
  click('.SubCategory .TagCategory-content')
  assert not p.locator('#kz-end').is_visible()
  click('.IndexPage-nav .App-titleControl>button');snap(p,'menu')
  p.keyboard.press('Escape');p.wait_for_timeout(450)
  click('.DiscussionListItem-main');p.wait_for_selector('.Post-actions')
  click('.Post-actions .item-reply button');snap(p,'compose')
  p.set_viewport_size({'width':390,'height':445});snap(p,'key')
  assert not p.locator('#kz-mobile nav').is_visible()
  p.goto(origin+'/');p.wait_for_timeout(550)
  click('#kz-mobile a:has-text("Profil")');snap(p,'profile')
  click('.UserPage-nav .App-titleControl>button');click('.UserPage-nav .item-settings a');snap(p,'prefs')
  p.go_back();p.wait_for_timeout(500)
  click('#kz-mobile a:has-text("Ana Sayfa")')
  click('.IndexPage-newDiscussion');snap(p,'create')
  print('fields',p.locator('.DiscussionComposer-title').count())
  assert not err,err
  assert p.locator('.DiscussionComposer-title').count()==1
