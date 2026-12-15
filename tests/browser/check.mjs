// Synthetic CI, no network access to a real forum. Exercise the exact SRI fields with real Mithril.
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const read=f=>readFileSync(f,'utf8');
const install='install/kuzgun-unified/';
const header=read(install+'custom-header.html'),footer=read(install+'custom-footer.html');
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',headless:true});
try {
 const errors=[],writes=[];
 const p=await browser.newPage({viewport:{width:390,height:820},hasTouch:true});
 p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(6000);
 const origin='https://fixture.test';
 const html='<!doctype html><html lang="tr"><head><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0}</style></head><body>'+
  header+'<div id="app" class="App"><div id="header-secondary"><div class="item-search"><button class="Search-input">Ara</button></div></div><main id="content"></main><footer>Sağlayıcı</footer></div>'+
  footer+'<script src="/mithril.js"></script><script src="/fixture.js"></script></body></html>';
 let malformed='',delay=false;
 await p.route('**/*',async route=>{
  const r=route.request(),url=new URL(r.url());
  if(r.method()!=='GET')writes.push(r.method());
  if(r.resourceType()==='document')return route.fulfill({contentType:'text/html',body:html});
  if(url.hostname==='cdn.jsdelivr.net'){
   if(url.pathname.includes('/assets/optimized/logos/'))return route.fulfill({path:'assets/optimized/logos/'+url.pathname.split('/').pop()});
   if(url.pathname.includes('/dist/unified/')){
    const file=url.pathname.split('/').pop();
    return route.fulfill({headers:{'Access-Control-Allow-Origin':'*'},contentType:file.endsWith('.js')?'application/javascript':'text/css',body:read('dist/unified/'+file)+(file===malformed?' ':'')});
   }
  }
  if(url.origin!==origin)return route.abort();
  if(url.pathname==='/mithril.js')return route.fulfill({path:'tests/browser/node_modules/mithril/mithril.min.js'});
  if(url.pathname==='/fixture.js')return route.fulfill({path:'tests/browser/fixture.js'});
  if(url.pathname==='/api/discussions'){
   const status=Number(await p.evaluate(()=>window.statusCode||200));
   if(delay)await new Promise(resolve=>setTimeout(resolve,850));
   return route.fulfill({status,json:{data:[{id:'7',type:'discussions',attributes:{title:'Deneme <b>metin</b>',commentCount:1}}]}}).catch(()=>{});
  }
  return route.abort();
 });
 await p.goto(origin);
 await p.waitForSelector('.kz-row');
 assert.equal(await p.locator('.kz-row b').count(),0);
 assert.equal(await p.locator('#kz-mobile [aria-current]').count(),1);
 assert(await p.locator('#kz-end').isVisible());
 await p.locator('#kz-mobile button').tap();
 assert(await p.locator('#search-test').isVisible());
 await p.evaluate(()=>document.querySelector('#search-test').remove());
 await p.locator('#kz-brand button').tap();
 assert.equal(await p.locator('.kz-lines span').first().evaluate(e=>getComputedStyle(e).animationPlayState),'paused');
 await p.emulateMedia({reducedMotion:'reduce'});
 await p.waitForSelector('#kz-brand button',{state:'hidden'});
 for(const width of [320,360,390,412,768,1024,1280,1440]){
  await p.setViewportSize({width,height:810});
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),String(width));
  assert.equal(await p.locator('#kz-mobile nav').isVisible(),width<768);
 }
 await p.setViewportSize({width:390,height:810});
 await p.locator('.kz-row').tap();
 await p.waitForSelector('.thread');
 assert(await p.locator('#kz-end').isHidden());
 await p.locator('#kz-mobile a[href="/"]').tap();
 await p.waitForSelector('.kz-row');
 await p.evaluate(()=>{window.statusCode=403});
 await p.locator('.kz-feed header button').tap();
 await p.waitForSelector('.kz-feed p a');
 assert.equal(await p.locator('.kz-row').count(),0);
 await p.evaluate(()=>{window.statusCode=200});
 delay=true;
 const pending=p.waitForRequest(r=>r.url().includes('/api/discussions'));
 await p.locator('.kz-feed header button').tap();
 await pending;
 await p.evaluate(()=>{app.session.user=null;window.statusCode=403;m.redraw.sync()});
 await p.waitForTimeout(1050);
 assert.equal(await p.locator('.kz-row,#kz-mobile a[href^="/u/"]').count(),0);
 for(malformed of ['forum.css','forum.js']){
  await p.goto(origin);
  await p.waitForSelector('.category');
  assert.equal(await p.locator('#kz-mobile nav').count(),0);
  await p.locator('.category').tap();
  await p.waitForSelector('.thread');
 }
 assert.deepEqual(writes,[]);assert.deepEqual(errors,[]);
 console.log('Synthetic Mithril navigation, identity, layout, fallback and SRI passed.');
}finally{await browser.close()}
