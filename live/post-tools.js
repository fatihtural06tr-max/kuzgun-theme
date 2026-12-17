/* KUZGUN post tools V3, native Flarum 1.x component extension. */
(function(){
'use strict';
if(window.__kgPostToolsV3)return;
window.__kgPostToolsV3=true;
const root='https://cdn.jsdelivr.net/gh/fatihtural06tr-max/kuzgun-theme@14bd3478b76444075b06d47c2653a7d779dff52a/assets/optimized/ranks/';
const names=[
 ['ÇAYLAK','member/caylak.webp'],['NEFER','member/nefer.webp'],['AKINCI','member/akinci.webp'],['YAVUZ','member/yavuz.webp'],['KIDEMLİ KUZGUN','member/kidemli-kuzgun.webp'],['SERDAR','member/serdar.webp'],['BAŞBUĞ','member/basbug.webp'],
 ['MODERATÖR','admin/moderator.webp'],['KIDEMLİ MODERATÖR','admin/kidemli-moderator.webp'],['SÜPER MODERATÖR','admin/super-moderator.webp'],['BAŞ YÖNETİCİ','admin/bas-yonetici.webp'],['KURUCU','admin/kurucu.webp']
];
const norm=s=>String(s||'').normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('tr-TR');
const map=new Map(names.map((p,i)=>[norm(p[0]),{name:p[0],path:p[1],priority:i}]));
function ranks(user,m){
 if(!user)return null;
 let labels=[],admin=false;
 try{const gs=user.groups?.();if(Array.isArray(gs))for(const g of gs){if(!g)continue;if(String(g.id?.())==='1')admin=true;labels.push(g.nameSingular?.());}}catch{}
 try{const rr=user.ranks?.();if(Array.isArray(rr))for(const r of rr)labels.push(typeof r==='string'?r:r?.name?.());}catch{}
 const matching=labels.map(n=>map.get(norm(n))).filter(Boolean);
 const out=[];
 for(const prefix of ['admin/','member/']){
  const best=matching.filter(r=>r.path.startsWith(prefix)).sort((a,b)=>b.priority-a.priority)[0];
  if(best)out.push(m('img',{key:best.path,src:root+best.path,alt:best.name,title:best.name,loading:'lazy',decoding:'async',onerror:e=>{e.currentTarget.style.display='none';}}));
  else if(prefix==='admin/'&&admin)out.push(m('span.kg-post-rank-text',{key:'admin'},'YÖNETİCİ'));
 }
 return out.length?m('div.kg-post-ranks',out):null;
}
async function share(app,post){
 let url;
 try{url=new URL(app.route.post(post),location.origin);if(url.origin!==location.origin)return;}catch{return;}
 const title=post.discussion?.()?.title?.()||document.title;
 if(navigator.share){try{await navigator.share({title,url:url.href});return;}catch(e){if(e.name==='AbortError')return;}}
 try{await navigator.clipboard.writeText(url.href);if(app.alerts?.show)app.alerts.show({type:'success'},'Gönderi bağlantısı kopyalandı.');else window.prompt('Gönderi bağlantısı',url.href);}
 catch{window.prompt('Gönderi bağlantısını kopyala:',url.href);}
}
let attempts=0;
function install(){
 const c=window.flarum?.core?.compat,m=window.m;
 const E=c?.extend?.extend,CP=c?.['components/CommentPost'],app=c?.app;
 if(!E||!CP||!app||typeof m!=='function'){
  if(++attempts<100)setTimeout(install,100);
  return;
 }
 E(CP.prototype,'headerItems',function(items){
  const p=this.attrs?.post;if(!p||p.isHidden?.()&&!this.revealContent)return;
  const v=ranks(p.user?.(),m);if(v)items.add('kgRanks',v,85);
 });
 E(CP.prototype,'actionItems',function(items){
  const p=this.attrs?.post;if(!p||p.isHidden?.()&&!this.revealContent)return;
  items.add('kgShare',m('button.Button.Button--flat.kg-post-share',{type:'button',title:'Paylaş','aria-label':'Gönderiyi paylaş',onclick:()=>share(app,p)},[m('i.fas.fa-share-alt.icon',{'aria-hidden':'true'}),' Paylaş']),-100);
 });
 document.documentElement.classList.add('kg-post-tools-ready');
 try{m.redraw();}catch{}
}
install();
})();