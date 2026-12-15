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
    const hide=!home() || !document.querySelector('#content .CategoriesPage');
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
