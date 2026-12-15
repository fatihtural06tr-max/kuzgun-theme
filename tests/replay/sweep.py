from run import *
with sync_playwright() as pw:
 for engine in sys.argv[1:] or ['chromium']:
  try:b=getattr(pw,engine).launch(**({'executable_path':'/usr/bin/chromium','args':['--no-sandbox']} if engine=='chromium' else {"executable_path":os.environ.get("WEBKIT_BIN",pw.webkit.executable_path)} if engine=="webkit" else {}))
  except Exception:raise
  print(engine,b.version,flush=True)
  p=b.new_page(viewport={'width':390,'height':844},has_touch=True)
  req,err=setup(p)
  for k,path in [('home','/'),('tag','/t/teskilat-duyurulari'),('topic','/d/1-rehber'),('user','/u/deniz'),('settings','/settings'),('all','/all')]:
   p.goto(origin+path)
   p.wait_for_timeout(650)
   if k=='home':p.wait_for_selector('.kz-row',timeout=18000)
   if k=='home':assert p.locator('#kz-end').is_visible()
   for w in [320,360,390,412,768,1024,1280,1440]:
    p.set_viewport_size({'width':w,'height':815 if w<768 else 965})
    p.wait_for_timeout(350)
    result=p.evaluate("""()=>{const controls=[...document.querySelectorAll('#app .App-backControl>button,#app .App-titleControl>button,#app .App-primaryControl>button')].map(e=>e.getBoundingClientRect()).filter(x=>x.width>0);let collision=false;
    for(let i=0;i<controls.length;i++)for(let j=0;j<i;j++){const a=controls[i],b=controls[j];if(Math.min(a.right,b.right)>Math.max(a.left,b.left)+1 && Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)+1) collision=true}
    return [document.documentElement.scrollWidth>innerWidth,collision,document.querySelectorAll('#kz-mobile nav').length,document.querySelectorAll('.kz-row').length]}""")
    assert result[:3]==[False,False,1] and (k!='home' or result[3]),(k,w,result)
    if engine=="chromium":
     p.screenshot(path=R/f'{k}{w}.jpg',quality=90)
   assert not err,(k,err)
   print(engine,k,'ok',flush=True)
  b.close()
