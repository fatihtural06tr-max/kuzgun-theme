/* KUZGUN: pinned layout bundle, native controls preserved. */
(()=>{
'use strict';
const header="<div id=\"kz-brand\" class=\"kg-v4\" role=\"banner\">\n  <a href=\"/\" aria-label=\"KUZGUN Türk Siber Teşkilatı ana sayfası\">\n    <img width=\"76\" height=\"76\" alt=\"\" referrerpolicy=\"no-referrer\" src=\"https://cdn.jsdelivr.net/gh/fatihtural06tr-max/kuzgun-theme@d827fd1b59e6a508db714a530bb9ce02d5370eff/assets/optimized/logos/emblem.webp\">\n    <span class=\"kz-wordmark\"><span><strong>KUZGUN</strong><small>TÜRK SİBER<br>TEŞKİLATI</small></span>\n      <span class=\"kz-lines\"><span>Ya devlet başa, ya kuzgun leşe.</span></span></span></a>\n  <button type=\"button\" hidden aria-label=\"Hareketi duraklat\"></button>\n</div>\n", footer="<footer id=\"kz-end\" aria-label=\"KUZGUN altbilgi\"><div class=\"kz-footer-inner\"><strong>KUZGUN — TÜRK SİBER TEŞKİLATI</strong><nav aria-label=\"Alt bağlantılar\"><a href=\"/\">Ana Sayfa</a><a href=\"/tags\">Kategoriler</a><a href=\"/all\">Konular</a><a href=\"https://www.instagram.com/siberkuzgun/\" target=\"_blank\" rel=\"noopener noreferrer\">Instagram</a></nav><p>© 2026 KUZGUN · Türk milleti var olsun.</p><p>5651 sayılı Kanun'un 4. maddesi uyarınca üyeler yayımladıkları içeriklerden sorumludur. Yönetimin kanuni yükümlülükleri saklıdır.</p></div></footer><div id=\"kz-mobile\"></div>";
function boot(){
 if(document.getElementById('kz-brand')||document.getElementById('kz-mobile'))return;
 const root=document.querySelector('body > #app');
 const style=document.getElementById('kz-atlas-r2-css');
 if(!root||!style)return;
 function mount(){
  if(document.getElementById('kz-brand'))return;
  const insert=(html,before)=>{for(const el of Array.from(new DOMParser().parseFromString(html,'text/html').body.children))document.body.insertBefore(document.importNode(el,true),before)};
  insert(header,root);insert(footer,root.nextSibling);
  const tidy=()=>{
 const isHome=location.pathname==='/' && !!root.querySelector('.CategoriesPage');
 for(const widget of root.querySelectorAll('.FofWidgets-Widget')){
  const title=widget.querySelector('.FofWidgets-Widget-title')?.textContent.trim(),content=widget.querySelector('.FofWidgets-Widget-content');
  const empty=title==='Sabit Konular'&&content?.textContent.trim()==='Henüz sabit konu yayımlanmadı.'&&!content.querySelector('a,button,input');
  widget.toggleAttribute('data-kz-empty-marker',!!empty);
  if(empty)widget.setAttribute('data-kz-empty','true');else widget.removeAttribute('data-kz-empty');
  const ancillary=!isHome&&['Öne çıkan konular','Forum İstatistikleri','Çevrimiçi Kullanıcılar'].includes(title);
  if(ancillary)widget.setAttribute('data-kz-ancillary','true');else widget.removeAttribute('data-kz-ancillary');
 }
 const topicId=location.pathname.match(/^\/d\/(\d+)(?:[-/]|$)/)?.[1];
 for(const list of root.querySelectorAll('.DiscussionPage .DiscussionList-discussions')){
  const rows=Array.from(list.querySelectorAll('.DiscussionListItem'));
  for(const row of rows){
   const a=row.querySelector('a.DiscussionListItem-main');
   let same=false;
   try{same=!!topicId&&!!a&&new URL(a.href,location.href).origin===location.origin&&new URL(a.href,location.href).pathname.match(/^\/d\/(\d+)(?:[-/]|$)/)?.[1]===topicId}catch{}
   if(same)row.setAttribute('data-kz-self-topic','true');else row.removeAttribute('data-kz-self-topic');
  }
  const section=list.closest('.DiscussionList')?.parentElement;
  if(section&&section!==root&&section.querySelectorAll('.DiscussionList').length===1&&Array.from(section.children).every(el=>el.matches('.DiscussionList,h2,h3,h4,hr'))&&rows.length&&rows.every(row=>row.dataset.kzSelfTopic==='true'))section.setAttribute('data-kz-self-section','true');
  else if(section)section.removeAttribute('data-kz-self-section');
 }
 if(!matchMedia('(max-width:767.98px)').matches)return;
 const visible=el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden';
 for(const title of root.querySelectorAll('.App-titleControl')){
  if(!visible(title)||title.closest('.Composer,.Modal,.App-drawer'))continue;
  const parent=title.offsetParent;
  const fixed=getComputedStyle(title).position==='fixed';
  const origin=fixed?0:(parent?.getBoundingClientRect().left||0)+(parent?.clientLeft||0);
  const tr=title.getBoundingClientRect();
  let left=48,right=document.documentElement.clientWidth-8;
  for(const el of root.querySelectorAll('.App-backControl,.App-primaryControl')){
   if(el===title||title.contains(el)||el.contains(title)||!visible(el)||el.closest('.Composer,.Modal,.App-drawer'))continue;
   const r=el.getBoundingClientRect();
   if(r.height<=0||r.width<=0||r.bottom<=tr.top||r.top>=tr.bottom)continue;
   if(el.classList.contains('App-backControl'))left=Math.max(left,r.right+5);
   else right=Math.min(right,r.left-5);
  }
  const width=Math.max(0,right-left);
  title.style.setProperty('--kz-title-left',Math.round(left-origin)+'px');
  title.style.setProperty('--kz-title-width',Math.floor(width)+'px');
 }
};
  let pending=false;const observer=new MutationObserver(()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;tidy()})}});observer.observe(root,{childList:true,subtree:true,characterData:true});window.addEventListener('resize',tidy,{passive:true});window.addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;tidy()})}},{passive:true});tidy();
  (()=>{
'use strict';
const art=[["ÇAYLAK","ranks/member/caylak.webp","ranks/member/caylak.webp",512,173],["NEFER","ranks/member/nefer.webp","ranks/member/nefer.webp",512,173],["AKINCI","ranks/member/akinci.webp","ranks/member/akinci.webp",512,173],["YAVUZ","ranks/member/yavuz.png","ranks/member/yavuz.webp",512,171],["KIDEMLİ KUZGUN","ranks/member/kidemli-kuzgun.webp","ranks/member/kidemli-kuzgun.webp",512,188],["SERDAR","ranks/member/serdar.webp","ranks/member/serdar.webp",512,171],["BAŞBUĞ","ranks/member/basbug.webp","ranks/member/basbug.webp",512,171],["MODERATÖR","ranks/admin/moderator.png","ranks/admin/moderator.webp",512,171],["KIDEMLİ MODERATÖR","ranks/admin/kidemli-moderator.png","ranks/admin/kidemli-moderator.webp",512,171],["SÜPER MODERATÖR","ranks/admin/super-moderator.png","ranks/admin/super-moderator.webp",512,171],["BAŞ YÖNETİCİ","ranks/admin/bas-yonetici.png","ranks/admin/bas-yonetici.webp",512,171],["KURUCU","ranks/admin/kurucu.png","ranks/admin/kurucu.webp",512,171],["PARS RED TEAM","units/pars-red-team.gif","units/pars-red-team.webp",512,171],["BLUE TEAM","units/blue-team.gif","units/blue-team.webp",512,171],["İSTİHBARAT TİMİ","units/istihbarat.gif","units/istihbarat.webp",512,171],["SİBER MÜDAHALE TİMİ","units/siber-mudahale.gif","units/siber-mudahale.webp",512,171],["YAZILIM VE AR-GE BİRİMİ","units/yazilim-arge.gif","units/yazilim-arge.webp",512,171],["GRAFİK TASARIM BİRİMİ","units/grafik-tasarim.gif","units/grafik-tasarim.webp",512,171],["BASIN VE MEDYA BİRİMİ","units/basin-medya.gif","units/basin-medya.webp",512,171],["KUZGUN AKADEMİ","units/akademi.gif","units/akademi.webp",512,171]];
// Only the current visitor's forum list. Never a public feed or a second store.
const tabs = [
  ['Yeni Mesajlar','-lastPostedAt'], ['Yeni Konular','-createdAt'],
  ['Popüler','-commentCount'], ['Yanıtsız','commentCount']
];
function rows(doc, index) {
  if (!Array.isArray(doc?.data)) throw Error('format');
  const related = new Map((Array.isArray(doc.included)?doc.included:[]).filter(r=>r && typeof r.type==='string' && typeof r.id==='string').map(r=>[r.type+'/'+r.id,r.attributes]));
  const seen=new Set();
  const list = [];
  for (const record of doc.data.slice(0,20)) {
    if(!record || typeof record!=='object')continue;
    const {attributes:a,id,type,relationships:rel} = record;
    if (type !== 'discussions' || typeof id!=='string' || !/^[1-9]\d{0,14}$/.test(id) || typeof a?.title !== 'string' ||
        a.isPrivate || a.isHidden || a.isApproved === false || a.hiddenAt || a.deletedAt) continue;
    if(seen.has(id))continue;
    seen.add(id);
    const count = a.commentCount;
    if (index===3 && count!==1) continue;
    const author = rel?.[index===1?'user':'lastPostedUser']?.data;
    const tag = rel?.tags?.data?.[0];
    const date = new Date(index===1 ? a.createdAt : a.lastPostedAt);
    const meta = [related.get('tags/'+tag?.id)?.name,related.get('users/'+author?.id)?.displayName,
      Number.isFinite(+date) ? date.toLocaleDateString('tr-TR',{day:'numeric',month:'short'}) : null,
      Number.isSafeInteger(count) && count>=1 ? (count-1)+'\u00a0yanıt' : null];
    list.push({id:String(id),title:a.title.slice(0,500),meta:meta.filter(v=>typeof v==='string').join(' · ')});
    if (list.length===5) break;
  }
  return list;
}
let nextRequest=0;
function activity() {
  let controller, wake, alive=true, index=0, status='', list=[], waiting=false;
  const actor=actorKey();
  function current() {
    return alive && actor===actorKey() && home();
  }
  function stop() {
    clearTimeout(wake);
    controller?.abort();
    controller=null;
    list=[];
    waiting=false;
  }
  async function load(i) {
    stop();
    index=i;
    if (!current()) return;
    if (Date.now()<nextRequest) {
      status='Yenileme için lütfen bekleyin.';
      wake=setTimeout(()=>{if(current()) load(i)},Math.min(300000,nextRequest-Date.now()+10));
      m.redraw();
      return;
    }
    if (!navigator.onLine) {status='Çevrimdışısınız.';m.redraw();return}
    nextRequest=Date.now()+1200;
    const call=controller=new AbortController();
    const timer=setTimeout(()=>call.abort(),8500);
    waiting=true;status='Yükleniyor…';m.redraw();
    try {
      const url=new URL(app.forum.attribute('apiUrl')+'/discussions',location.origin);
      if (url.origin!==location.origin || url.pathname!=='/api/discussions') throw Error('route');
      url.search=new URLSearchParams({sort:tabs[i][1],'page[limit]':i===3?'20':'8',include:'user,lastPostedUser,tags'});
      const response=await fetch(url,{credentials:'same-origin',redirect:'error',cache:'no-store',
        headers:{Accept:'application/vnd.api+json'},signal:call.signal});
      if (response.status===429) {
        const retry=response.headers.get('Retry-After');
        const delay=retry && /^\d+$/.test(retry) ? Number(retry)*1000 : Date.parse(retry)-Date.now();
        nextRequest=Date.now()+Math.min(3600000,Math.max(30000,Number.isFinite(delay)?delay:0));
      }
      if (!response.ok) throw Error('list');
      const doc=await response.json();
      if (controller!==call || !current()) return;
      list=rows(doc,i);
      status=list.length?'':'Bu görünümde konu bulunamadı.';
    } catch {
      if (controller===call && current()) status='Liste alınamadı. Forum akışından devam edebilirsiniz.';
    } finally {
      clearTimeout(timer);
      if (controller===call && current()) {waiting=false;controller=null;m.redraw()}
    }
  }
  function leave(){stop();status='Listeyi yenileyebilirsiniz.';m.redraw()}
  function restore(e){if(e.persisted && current())load(index)}
  return {
    oncreate(){window.addEventListener('pagehide',leave);window.addEventListener('offline',leave);window.addEventListener('pageshow',restore);load(0)},
    onremove(){alive=false;stop();window.removeEventListener('pagehide',leave);window.removeEventListener('offline',leave);window.removeEventListener('pageshow',restore)},
    view(){
      if (!current()) return null;
      return m('section.kz-feed',{'aria-label':'Son Aktiviteler'},[
        m('header',[m('h2','Son Aktiviteler'),m('button',{type:'button','aria-label':'Listeyi yenile',disabled:waiting,onclick:()=>load(index)},icon('sync-alt'))]),
        m('nav',{'aria-label':'Etkinlik sıralaması'},tabs.map(([label],i)=>m('button',{type:'button','aria-pressed':String(i===index),
          title:i===2?'En fazla yanıt alanlar':label,onclick:()=>load(i)},label))),
        m('div',{'aria-live':'polite','aria-busy':String(waiting)},status?m('p',[status,' ',!waiting && m(Link,{href:app.route('index')},'Tüm Konular')]):
          list.map(item=>m(Link,{className:'kz-row',href:app.route('discussion',{id:item.id})},[m('strong',item.title),m('span',item.meta)])))
      ]);
    }
  };
}

function translate() {
  const t=app.translator;
  if (t.getLocale()!=='tr') return;
  const labels={
    "ernestdefoe-calendar.forum.nav":"Takvim","ernestdefoe-calendar.forum.page_title":"Takvim",
    "ernestdefoe-calendar.forum.heat_contributions":"katkı","ernestdefoe-calendar.forum.heat_current_streak":"günlük seri",
    "ernestdefoe-calendar.forum.heat_longest_streak":"en uzun seri","ernestdefoe-calendar.forum.heat_active_days":"etkin gün",
    "ernestdefoe-calendar.forum.heat_less":"Az","ernestdefoe-calendar.forum.heat_more":"Çok",
    'fof-categories.forum.last_discussion_widget.no_discussions':'Henüz konu yok',
    'justoverclock-hot-discussions.forum.widget-title':'Öne çıkan konular',
    'forumaker-magicbb.forum.composer.hide_reply_button':'Yanıtla aç',
    'forumaker-magicbb.forum.composer.hide_like_button':'Teşekkürle aç'
  };
  const chat={
    'nav.chat':'Sohbet','drawer.title':'Sohbet','drawer.full_screen':'Tam ekran','drawer.close':'Sohbeti kapat',
    'drawer.channel_actions':'Kanal işlemleri','drawer.expand':'Genişlet','drawer.collapse':'Daralt',
    'sidebar.channels':'Kanallar','sidebar.direct_messages':'Özel mesajlar','sidebar.back_to_channels':'Kanallara dön',
    'sidebar.search':'Ara','sidebar.new_direct':'Sohbet başlat','sidebar.browse_channels':'Kanalları keşfet',
    'sidebar.new_channel':'Yeni kanal','sidebar.my_threads':'Yazışmalarım','sidebar.bookmarks':'Yer imleri',
    'channel.no_messages':'Henüz mesaj yok.','channel.search_in_channel':'Kanalda ara','channel.view_info':'Kanal bilgileri',
    'stream.yesterday':'Dün','stream.today':'Bugün','stream.new_messages':'Yeni mesajlar',
    'stream.jump_to_latest':'Son mesaja git','info.owner_badge':'Sahip','ranks.owner_default':'Sahip',
    'info.moderator_badge':'Moderatör','ranks.moderator_default':'Moderatör',
    'message.reply':'Yanıtla','message.edit':'Düzenle','message.delete':'Sil',
    'composer.placeholder':'{channel} kanalına mesaj yaz','composer.placeholder_thread':'Yanıt yaz',
    'composer.placeholder_closed':'Bu kanal kapalı','composer.send':'Gönder','composer.send_enter':'Gönder (Enter)',
    'composer.attach':'Dosya ekle','composer.emoji':'Emoji ekle','composer.sticker':'Çıkartma ekle',
    'composer.send_failed':'Mesaj gönderilemedi.','composer.upload_failed':'Dosya yüklenemedi.',
    'composer.cancel_edit':'İptal','composer.editing':'Mesajı düzenle','composer.remove_upload':'Eki kaldır',
    'search.title':'Sohbette ara','search.placeholder':'Tüm kanallarda ara','search.empty':'Mesaj bulunamadı.'
  };
  for(const [key,value] of Object.entries(chat)) labels['ramon-chat.forum.'+key]=value;
  t.addTranslations(labels);
}
function insignia(user,stats) {
  if (!user) return null;
  const parts=[],seen=new Set(),eligible=[];
  for(const group of user.groups?.()||[]) {
    const raw=group?.nameSingular?.();
    if(typeof raw!=='string')continue;
    const name=raw.normalize('NFC').trim().toLocaleUpperCase('tr-TR');
    const asset=art.find(a=>a[0]===name);
    if(!asset || seen.has(name)) continue;
    if(!asset[1].startsWith('ranks/member/') && privileged.get(String(group.id?.()))!==name) continue;
    seen.add(name);eligible.push(asset);
  }
  const highest=prefix=>eligible.filter(a=>a[1].startsWith(prefix)).sort((a,b)=>art.indexOf(b)-art.indexOf(a))[0];
  const chosen=[highest('ranks/admin/'),highest('ranks/member/'),...eligible.filter(a=>a[1].startsWith('units/')).sort((a,b)=>art.indexOf(a)-art.indexOf(b)).slice(0,2)].filter(Boolean);
  for(const [name,original,poster,w,h] of chosen) {
    const image='https://cdn.jsdelivr.net/gh/fatihtural06tr-max/kuzgun-theme@';
    const still=image+'d827fd1b59e6a508db714a530bb9ce02d5370eff/assets/optimized/'+poster;
    const moving=original.endsWith('.gif')&&!paused;
    parts.push(m('picture',[
      moving && m('source',{media:'(prefers-reduced-motion: reduce)',srcset:still}),
      m('img',{src:moving?image+'55c030005a1d5ef385f17dfb1675202e44793403/assets/'+original:still,
        width:w,height:h,loading:'lazy',decoding:'async',referrerpolicy:'no-referrer',alt:name,
        onerror:e=>{e.redraw=false;const img=e.currentTarget;img.hidden=true;if(img.nextElementSibling)img.nextElementSibling.hidden=false}}),
      m('span',{hidden:true},name)
    ]));
  }
  if(stats) {
    const values=[[user.discussionCount?.(),'konu'],[user.commentCount?.(),'mesaj']]
      .filter(([n])=>Number.isSafeInteger(n)&&n>=0).map(pair=>pair.join(' '));
    if(values.length) parts.push(m('small',values.join(' · ')));
  }
  return parts.length?m('span.kz-insignia',parts):null;
}
const privileged=new Map([['4','MODERATÖR']]);
function hook(namespace,path,method,fn) {
  let applied=false;
  function attach(component) {
    const proto=component?.prototype;
    if(applied || typeof proto?.[method]!=='function') return;
    applied=true;
    extend(proto,method,function(items,...args){
      try {fn.call(this,items,...args)} catch {warn()}
    });
  }
  try {flarum.reg.onLoad(namespace,path,attach)} catch {warn()}
}
function integrations() {
  hook('core','forum/components/Composer','oncreate',function(){
    const viewport=window.visualViewport;
    if(!viewport || !this.element) return;
    let raf;
    const size=()=>{
      cancelAnimationFrame(raf);
      raf=requestAnimationFrame(()=>{
        if(!this.element?.isConnected || viewport.scale!==1) return;
        this.element.style.setProperty('--k-vh',Math.floor(viewport.height)+'px');
        if(typeof this.updateHeight==='function') this.updateHeight();
      });
    };
    this.kzCleanup=()=>{cancelAnimationFrame(raf);viewport.removeEventListener('resize',size)};
    viewport.addEventListener('resize',size);
    size();
  });
  hook('core','forum/components/Composer','onremove',function(){this.kzCleanup?.()});
  hook('core','forum/components/HeaderPrimary','items',function(items){
    const links=[['Ana Sayfa','categories'],['Kategoriler','tags'],['Yeni Mesajlar','index','latest'],['Yeni Konular','index','newest']];
    if(app.forum.attribute('canViewUserDirectory') && app.forum.attribute('canSeeUserDirectoryLink')) links.push(['Üyeler','fof_user_directory']);
    if(app.session.user && app.forum.attribute('canUseChat')) links.push(['Sohbet','chat.index']);
    links.forEach(([label,key,sort],i)=>{
      if(!app.routes[key]) return;
      const href=app.route(key,sort?{sort}:{});
      items.add('kzNav'+i,m(Link,{className:'Button Button--link kz-link',href,'aria-current':active(href)},label),50-i);
    });
  });
  hook('fof-categories','forum/components/CategoriesPage','contentItems',function(items){
    // Keep the item slot stable until removal. Each FoF Category remount adds a resize listener.
    if(app.forum.attribute('canViewForum')) items.add('kzFeed',m('div.kz-activity',m(activity,{key:actorKey()})),-100);
  });
  hook('core','forum/components/PostUser','userViewItems',function(items,user){
    const badge=insignia(user,false);
    if(badge && app.current?.matches?.('flarum/forum/components/DiscussionPage')) items.add('kzMember',badge,-10);
  });
  hook('core','forum/components/CommentPost','oninit',function(){this.subtree?.check?.(()=>paused)});
  hook('core','forum/components/CommentPost','sideItems',function(items){
    const badge=insignia(this.attrs.post.user(),false);
    if(badge)items.add('kzSideMember',badge,-10);
  });
  hook('core','forum/components/UserCard','infoItems',function(items){
    const badge=insignia(this.attrs.user,false);
    if(badge) items.add('kzMember',badge,110);
  });
  hook('core','forum/components/DiscussionHero','items',function(items){
    const d=this.attrs.discussion, date=d.createdAt(), author=d.user();
    const info=[author && author.displayName(),date?.toLocaleDateString('tr-TR')].filter(Boolean);
    if(info.length) items.add('kzMeta',m('small',info.join(' · ')),-100);
    /* Native navigation retained. */
  });
  hook('core','forum/components/DiscussionComposer','headerItems',function(items){
    const len=Array.from(this.title()).length;
    items.add('kzLength',m('small.kz-count',{'data-outside':len<15||len>120?true:null,title:'Önerilen başlık uzunluğu 15–120 karakter'},len+' / 120'),-100);
  });
}

let app,m,Link,extend,paused=false,attempt=0;
const actors=new WeakMap();
let generation=0;
function identity(value){
  if(!value) return 0;
  if(!actors.has(value)) actors.set(value,++generation);
  return actors.get(value);
}
function actorKey(){const u=app.session.user;return identity(app.session)+'-'+identity(u)+'-'+(typeof u?.id==='function'?String(u.id()):'')}
function warn(){console.warn('KUZGUN ek görünüm yüklenemedi.')}
function home(){
  return app.routes.categories?.path==='/' && location.pathname==='/' && !location.search;
}
function active(url){return location.pathname+location.search===url?'page':undefined}
function icon(name){return m('i.icon.fas.fa-'+name,{'aria-hidden':'true'})}
function profile(user) {
  let href,slug;
  try {href=app.route.user(user);if(typeof href!=='string') return;slug=decodeURIComponent(href.slice(3));} catch {return}
  if (!/^\/u\/[^/?#\\]+$/.test(href)) return;
  if(!slug || slug.length>200 || /[\x00-\x1f\x7f%/\\?#]/.test(slug) || /^\.{1,2}$/.test(slug)) return;
  return href;
}
function navigation(){
  const controls=[];
  const add=(label,symbol,href)=>{
    if(href) controls.push(m(Link,{href,'aria-current':active(href)},[icon(symbol),m('span',label)]));
  };
  const trigger=(label,symbol,selector)=>{
    const find=()=>document.querySelector('#header-secondary '+selector);
    if(find()) controls.push(m('button',{type:'button',onclick:()=>find()?.click()},[icon(symbol),m('span',label)]));
  };
  add('Ana Sayfa','home','/');
  if(app.routes.index) add('Yeni Mesajlar','bolt',app.route('index',{sort:'latest'}));
  trigger('Ara','search','.item-search button.Search-input');
  if(app.session.user){
    if(app.routes.notifications) add('Bildirimler','bell',app.route('notifications'));
    if(app.routes.user) add('Profil','user',profile(app.session.user));
  } else trigger('Giriş','sign-in-alt','.item-logIn button');
  return m('nav',{'aria-label':'Mobil gezinme'},controls);
}
function start(){
  const host=document.querySelector('body > #kz-mobile');
  const end=document.querySelector('body > #kz-end');
  const brand=document.querySelector('body > #kz-brand');
  if(!host || !end || !brand || host.dataset.ready || host.children.length) return;
  app=window.app;m=window.m;
  if(!document.querySelector('#app.App') || !app?.forum || !app.session || !app.routes || !window.flarum?.reg || !m?.mount || !m.route?.get()){
    if(++attempt<=40) setTimeout(start,125);
    return;
  }
  try {Link=flarum.reg.get('core','common/components/Link');extend=flarum.reg.get('core','common/extend')?.extend} catch {if(++attempt<=40)setTimeout(start,125);return}
  if(!getComputedStyle(document.body).getPropertyValue('--k-ink')) return;
  if(!Link || typeof extend!=='function'){if(++attempt<=40)setTimeout(start,125);return}
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const button=brand.querySelector('button');
  if(!button)return;
  host.dataset.ready='1';
  let manual=!!navigator.connection?.saveData;
  function update(){
    paused=motion.matches || manual || document.hidden;
    brand.classList.toggle('kz-running',!motion.matches);
    brand.classList.toggle('kz-paused',paused);
    button.hidden=motion.matches;
    button.setAttribute('aria-pressed',String(manual));
    button.className=manual?'fas fa-play':'fas fa-pause';
    button.setAttribute('aria-label',manual?'Hareketi sürdür':'Hareketi duraklat');
    m.redraw();
  }
  function toggle(){manual=!manual;update()}
  button.addEventListener('click',toggle);
  document.addEventListener('visibilitychange',update);
  motion.addEventListener('change',update);
  update();
  try {translate()} catch {warn()}
  integrations();
  function sync(){
    const hide=document.body.classList.contains('ChatFullPage');
    if(end.hidden!==hide) end.hidden=hide;
  }
  m.mount(host,{
    view(){try{return navigation()}catch{return null}},
    oncreate:sync,onupdate:sync,
    onremove(){
      button.removeEventListener('click',toggle);
      document.removeEventListener('visibilitychange',update);
      motion.removeEventListener('change',update);
      end.hidden=false;
    }
  });
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start,{once:true});
else start();

})();

 }
 if(style.sheet)mount();else style.addEventListener('load',mount,{once:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
