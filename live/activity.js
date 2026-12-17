(() => {
  'use strict';
  if (window.__kgActivityV1) return;
  window.__kgActivityV1 = true;
  const css = '#kg-activity{box-sizing:border-box;min-width:0;margin:0 0 14px;background:var(--kg-panel,#191b1d);color:var(--kg-ink,#eee);border-block:1px solid var(--kg-line,#333);border-radius:0}#kg-activity *{box-sizing:border-box}#kg-activity .kg-a-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));background:var(--kg-head,#242628)}#kg-activity .kg-a-tabs button{font:inherit;font-size:13px;font-weight:650;color:inherit;background:transparent;border:0;border-bottom:2px solid transparent;padding:11px 3px;min-height:44px;cursor:pointer}#kg-activity .kg-a-tabs button[aria-pressed=true]{border-bottom-color:var(--kg-accent,#ddd);background:rgba(255,255,255,.045)}#kg-activity button:focus-visible,#kg-activity a:focus-visible{outline:2px solid currentColor;outline-offset:-2px}#kg-activity .kg-a-list{list-style:none;padding:0;margin:0}#kg-activity .kg-a-row{display:flex;align-items:center;gap:10px;padding:9px 13px;border-bottom:1px solid var(--kg-line,#333);min-width:0}#kg-activity .kg-a-avatar{display:grid;place-items:center;flex:0 0 28px;height:28px;border-radius:50%;background:#36383b;color:#ddd;font-size:13px;font-weight:700;overflow:hidden}#kg-activity .kg-a-avatar img{width:100%;height:100%;object-fit:cover}#kg-activity .kg-a-info{min-width:0;flex:1}#kg-activity .kg-a-info a{display:block;color:inherit;font-size:14px;font-weight:650;line-height:1.4;overflow-wrap:anywhere}#kg-activity .kg-a-meta{color:var(--kg-muted,#a4a9ae);font-size:11px;line-height:1.5;overflow-wrap:anywhere}#kg-activity .kg-a-count{flex:none;font-size:11px;color:var(--kg-muted,#a4a9ae);font-variant-numeric:tabular-nums}#kg-activity .kg-a-state{padding:13px;color:var(--kg-muted,#a4a9ae);font-size:13px}#kg-activity .kg-a-more{display:block;padding:10px 13px;text-align:center;font-size:12px;color:var(--kg-muted,#a4a9ae)}.CategoriesPage .kg-a-replaced{display:none!important}@media(max-width:767px){.CategoriesPage #kg-activity{margin-inline:calc(50% - 50vw);width:auto;max-width:none}.CategoriesPage #kg-activity .kg-a-row{padding-inline:12px}}';
  const style=document.createElement('style');style.textContent=css;document.head.append(style);
  const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
  const tabs=[{label:'Yeni Konular',sort:'-createdAt',route:'newest'},{label:'Yeni Mesajlar',sort:'-lastPostedAt',route:'latest'},{label:'Popüler',sort:'-commentCount',route:'top'}];
  const panel=el('section');panel.id='kg-activity';panel.setAttribute('aria-label','Forum aktivitesi');
  const nav=el('div','kg-a-tabs'), list=el('ul','kg-a-list'), state=el('div','kg-a-state'), more=el('a','kg-a-more','Tüm konuları görüntüle');
  state.setAttribute('role','status');state.setAttribute('aria-live','polite');
  panel.append(nav,list,state,more);
  let seq=0, ready=false, started=false, hidden=null, pending=false, controller=null;
  const buttons=tabs.map((t,i)=>{const b=el('button','',t.label);b.type='button';b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>load(i));nav.append(b);return b;});
  function replaceSticky(){
    if(hidden&&!hidden.isConnected)hidden=null;
    const page=document.querySelector('.CategoriesPage');
    if(!page)return;
    const title=[...page.querySelectorAll('.FofWidgets-Widget-title')].find(n=>n.textContent.trim().replace(/\s+/g,' ').toLocaleLowerCase('tr')==='sabit konular');
    const widget=title?.closest('.FofWidgets-Widget');
    if(hidden&&hidden!==widget){hidden.classList.remove('kg-a-replaced');hidden=null;}
    if(ready&&widget){widget.classList.add('kg-a-replaced');hidden=widget;}
    else if(hidden){hidden.classList.remove('kg-a-replaced');hidden=null;}
  }
  function mount(){
    const page=document.querySelector('.CategoriesPage');
    if(!page){if(panel.isConnected)panel.remove();if(hidden){hidden.classList.remove('kg-a-replaced');hidden=null;}return;}
    const title=[...page.querySelectorAll('.FofWidgets-Widget-title')].find(n=>n.textContent.trim().replace(/\s+/g,' ').toLocaleLowerCase('tr')==='sabit konular');
    const anchor=title?.closest('.FofWidgets-Widget')||page.querySelector('.TagCategoryList');
    if(!anchor?.parentNode)return;
    if(!panel.isConnected||panel.parentNode!==anchor.parentNode||panel.nextElementSibling!==anchor){anchor.before(panel);}
    replaceSticky();
    if(!started){started=true;load(0);}
  }
  function schedule(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;mount();});}
  function formatDate(v){const d=new Date(v);return Number.isFinite(d.getTime())?new Intl.DateTimeFormat('tr-TR',{dateStyle:'short',timeStyle:'short'}).format(d):'';}
  function userFor(d,inc,key){const id=d.relationships?.[key]?.data?.id;return inc.get('users:'+id)?.attributes||{};}
  function avatar(user){
    const name=String(user.displayName||user.username||'Üye');
    const n=el('span','kg-a-avatar',name.slice(0,1).toLocaleUpperCase('tr'));
    n.setAttribute('aria-hidden','true');
    try{if(typeof user.avatarUrl!=='string'||!user.avatarUrl)return n;const u=new URL(user.avatarUrl,location.origin);if(u.origin===location.origin&&/^https?:$/.test(u.protocol)){const im=el('img');im.alt='';im.loading='lazy';im.referrerPolicy='no-referrer';im.addEventListener('error',()=>{n.textContent=name.slice(0,1).toLocaleUpperCase('tr');},{once:true});im.src=u.href;n.replaceChildren(im);}}catch{}
    return n;
  }
  function render(data,tab){
    const inc=new Map((Array.isArray(data.included)?data.included:[]).map(x=>[x.type+':'+x.id,x]));
    const rows=(Array.isArray(data.data)?data.data:[]).filter(d=>d.type==='discussions'&&/^\d+$/.test(String(d.id))&&d.attributes&&(tab!==1||Number(d.attributes.commentCount)>1)).slice(0,5);
    const frag=document.createDocumentFragment();
    for(const d of rows){const a=d.attributes,u=userFor(d,inc,tab===1?'lastPostedUser':'user'),name=u.displayName||u.username||'Üye',row=el('li','kg-a-row'),info=el('div','kg-a-info'),link=el('a','',String(a.title||'Başlıksız konu'));
      const number=Number(a.lastPostNumber);link.href='/d/'+String(d.id)+(tab===1&&Number.isSafeInteger(number)&&number>0?'/'+number:'');
      const tags=(d.relationships?.tags?.data||[]).map(t=>inc.get('tags:'+t.id)?.attributes?.name).filter(Boolean);
      const meta=el('div','kg-a-meta',[name,tags[0],formatDate(tab===1?a.lastPostedAt:a.createdAt)].filter(Boolean).join(' · '));
      info.append(link,meta);row.append(avatar(u),info,el('span','kg-a-count',Math.max(0,(Number(a.commentCount)||1)-1)+' cevap'));frag.append(row);}
    list.replaceChildren(frag);state.textContent=rows.length?'':'Henüz gösterilecek konu yok.';state.hidden=!!rows.length;
  }
  async function load(i){
    const ticket=++seq;controller?.abort();controller=new AbortController();const signal=controller.signal;
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
    more.href='/all?sort='+tabs[i].route;
    list.replaceChildren();state.hidden=false;state.textContent='Yükleniyor…';
    const q=new URLSearchParams({sort:tabs[i].sort,include:'user,lastPostedUser,tags','page[limit]':i===1?'20':'5'});
    try{const response=await fetch('/api/discussions?'+q,{credentials:'same-origin',headers:{Accept:'application/vnd.api+json'},signal});
      if(!response.ok)throw Error('HTTP '+response.status);const data=await response.json();if(!Array.isArray(data.data))throw Error('API format');
      if(ticket!==seq)return;render(data,i);ready=true;replaceSticky();
    }catch(e){if(ticket!==seq||e.name==='AbortError')return;state.textContent='Konular yüklenemedi. Sekmeye dokunarak tekrar deneyin.';ready=false;replaceSticky();}
  }
  const obs=new MutationObserver(schedule);obs.observe(document.documentElement,{childList:true,subtree:true});schedule();
})();
