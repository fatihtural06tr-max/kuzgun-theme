/* KUZGUN optional graphics; presentation only. Enable only after assets exist. */
(function(){
'use strict';
var KZ=window.KUZGUN_V5;
if(!KZ||!KZ.add||KZ.mod_rank_graphics)return;
KZ.mod_rank_graphics=true;
var src=document.currentScript&&document.currentScript.src;
if(!src)return;
var root=new URL('https://cdn.jsdelivr.net/gh/fatihtural06tr-max/kuzgun-theme@55c030005a1d5ef385f17dfb1675202e44793403/assets/');
var ready=false;
if(typeof fetch==='function')fetch(new URL('manifest.json',root),{credentials:'omit',cache:'no-store'}).then(function(r){if(!r.ok)throw Error('assets unavailable');return r.json();}).then(function(data){if(data.status==='imported'){ready=true;if(KZ.inited&&window.m)m.redraw();}}).catch(function(){});
var names=[["Çaylak","ranks/member/caylak.webp"],["Nefer","ranks/member/nefer.webp"],["Akıncı","ranks/member/akinci.webp"],["Yavuz","ranks/member/yavuz.png"],["Kıdemli Kuzgun","ranks/member/kidemli-kuzgun.webp"],["Serdar","ranks/member/serdar.webp"],["Başbuğ","ranks/member/basbug.webp"],["Moderatör","ranks/admin/moderator.png"],["Kıdemli Moderatör","ranks/admin/kidemli-moderator.png"],["Süper Moderatör","ranks/admin/super-moderator.png"],["Baş Yönetici","ranks/admin/bas-yonetici.png"],["Kurucu","ranks/admin/kurucu.png"],["PARS RED TEAM","units/pars-red-team.gif"],["BLUE TEAM","units/blue-team.gif"],["İSTİHBARAT TİMİ","units/istihbarat.gif"],["SİBER MÜDAHALE TİMİ","units/siber-mudahale.gif"],["YAZILIM VE AR-GE BİRİMİ","units/yazilim-arge.gif"],["GRAFİK TASARIM BİRİMİ","units/grafik-tasarim.gif"],["BASIN VE MEDYA BİRİMİ","units/basin-medya.gif"],["KUZGUN AKADEMİ","units/akademi.gif"]];
var map=Object.create(null);
function norm(s){return String(s||'').normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('tr-TR');}
names.forEach(function(x){map[norm(x[0])]=x[1];});
[['YAZILIM VE AR-GE','YAZILIM VE AR-GE BİRİMİ'],['GRAFİK TASARIM','GRAFİK TASARIM BİRİMİ'],['BASIN VE MEDYA','BASIN VE MEDYA BİRİMİ']].forEach(function(x){map[norm(x[0])]=map[norm(x[1])];});
KZ.add([function featRankGraphics(){

var H=KZ.h,E=H.E,R=H.R;
if(!E||!R)return;
function render(user){
if(!ready||!user)return null;
var seen=new Set(),out=[];
function add(name){var path=map[norm(name)];if(!path||seen.has(path))return;seen.add(path);
out.push(m('img.kz-rank-image',{key:path,src:new URL(path,root).href,alt:name,title:name,loading:'lazy',decoding:'async',onerror:function(e){e.currentTarget.hidden=true;}}));}
var labels=[];
(H.userGroups(user)||[]).forEach(function(g){if(g&&typeof g.nameSingular==='function'){labels.push(g.nameSingular());if(typeof g.id==='function'&&String(g.id())==='1')labels.push('Baş Yönetici');}});
(H.userRanks(user)||[]).forEach(function(r){if(r&&typeof r.name==='function')labels.push(r.name());});
var candidates=labels.map(function(n){return {name:n,path:map[norm(n)]};}).filter(function(x){return !!x.path;});
var priority=names.map(function(x){return x[1];});
['ranks/admin/','ranks/member/'].forEach(function(prefix){
var best=candidates.filter(function(x){return x.path.indexOf(prefix)===0;}).sort(function(a,b){return priority.indexOf(b.path)-priority.indexOf(a.path);})[0];
if(best)add(best.name);
});
candidates.filter(function(x){return x.path.indexOf('units/')===0;}).forEach(function(x){add(x.name);});
return out.length?m('div.kz-rank-images',out):null;
}
var CP=R('forum/components/CommentPost'), UC=H.C.UserCard;
if(CP){
E(CP.prototype,'headerItems',function(items){if(!H.isPhone())return;var p=this.attrs.post, v=render(p&&p.user());if(v)items.add('kzRankGraphics',v,85);});
E(CP.prototype,'sideItems',function(items){if(H.isPhone())return;var p=this.attrs.post,v=render(p&&p.user());if(v)items.add('kzRankGraphics',v,40);});
}
if(UC)E(UC.prototype,'contentItems',function(items){var v=render(this.attrs.user);if(v)items.add('kzRankGraphics',v,35);});
}]);
})();
