/* KUZGUN 6 — forum shell. Uses native models, routes and modal components. */
(function(){
'use strict';
var KZ=window.KUZGUN_V5;
if(!KZ||!KZ.add||KZ.mod_shell6)return;
KZ.mod_shell6=true;
KZ.add([function shell(){
var H=KZ.h,C=H.C,R=H.R;
if(!C.Link||!C.Avatar||!C.Component)return;
var host=document.getElementById('kz-shell-root');
if(!host)return;
if(host.dataset.kzMounted)return;
host.dataset.kzMounted='1';
var NL=R('forum/components/NotificationList'), Search=R('forum/components/GlobalSearch'), Login=R('forum/components/LogInModal'), Signup=R('forum/components/SignUpModal');
var panel='', lastRoute='', previous=null;
function link(name,href,ic,close){return href?m(C.Link,{href:href,className:'kz-shell-link',onclick:close?function(){set('');}:undefined},[ic?H.icon(ic):null,m('span',name)]):null;}
function route(n,p){return H.route(n,p);}
function set(p,restore){panel=panel===p?'':p;if(panel==='alerts'&&app.notifications&&typeof app.notifications.load==='function')H.safe('notifications',function(){var req=app.notifications.load();if(req&&typeof req.catch==='function')req.catch(function(){});});if(!panel&&restore&&previous&&document.contains(previous))previous.focus({preventScroll:true});m.redraw();}
function btn(p,name,ic,body){return m('button.kz-shell-btn',{type:'button',title:name,'aria-label':name,'aria-expanded':String(panel===p),'aria-controls':'kz-shell-panel',className:panel===p?'is-active':'',onclick:function(e){previous=e.currentTarget;set(p,true);}},body||H.icon(ic));}
function modal(Cls){set('');if(Cls&&app.modal)app.modal.show(Cls);}
function num(n){return typeof n==='number'&&isFinite(n)?H.fmt(n):null;}
function account(u){
var items=[link('Profilim',app.route.user(u),'fas fa-id-card',true),link('Hesap ayarlarım',route('settings'),'fas fa-cog',true),link('Gönderilerim',route('user.posts',{username:u.slug()}),'far fa-comment',true),link('Konularım',route('user.discussions',{username:u.slug()}),'far fa-file-alt',true),link('Takip ettiklerim',route('following'),'fas fa-star',true),link('İmza',route('user.signature',{username:u.slug()}),'fas fa-signature',true),link('Bildirimler',route('notifications'),'far fa-bell',true),link('Güvenlik',route('user.security',{username:u.slug()}),'fas fa-shield-alt',true)].filter(Boolean);
var counts=[['Mesaj',num(u.commentCount&&u.commentCount())],['Konu',num(u.discussionCount&&u.discussionCount())],['Puan',num(u.attribute('points'))]].filter(function(x){return x[1]!==null;});
return [m('div.kz-account-identity',[m(C.Link,{href:app.route.user(u),onclick:function(){set('');}},m(C.Avatar,{user:u})),m('div',[m(C.Link,{href:app.route.user(u),className:'kz-account-name',onclick:function(){set('');}},u.displayName()),m('div.kz-account-groups',H.userGroups(u).map(function(g){return m('span',g.nameSingular());})),m('div.kz-account-stats',counts.map(function(x){return m('span',[x[0],': ',m('b',x[1])]);}))])]),m('div.kz-account-links',items),typeof app.session.logout==='function'?m('button.kz-shell-logout',{type:'button',onclick:function(){app.session.logout();}},[H.icon('fas fa-sign-out-alt'),' Çıkış yap']):null];
}
function nav(u){return m('div.kz-account-links.kz-shell-navlinks',[link('Ana sayfa',H.homeHref(),'fas fa-home',true),link('Kategoriler',route('tags'),'fas fa-th-list',true),link('Yeni mesajlar',route('index',{sort:'latest'}),'far fa-comments',true),link('Yeni konular',route('index',{sort:'newest'}),'far fa-file-alt',true),app.forum.attribute('canViewUserDirectory')?link('Üyeler',route('fof_user_directory'),'fas fa-users',true):null,app.forum.attribute('canUseChat')?link('Sohbet',route('chat.index'),'fas fa-comment-dots',true):null,u?link('Takip ettiklerim',route('following'),'fas fa-star',true):null,!u&&Login?m('button.kz-shell-link',{type:'button',onclick:function(){modal(Login);}},'Giriş yap'):null,!u&&Signup?m('button.kz-shell-link',{type:'button',onclick:function(){modal(Signup);}},'Kayıt ol'):null]);}
function closeOutside(e){if(panel&&!host.contains(e.target))set('');}
function key(e){if(panel&&e.key==='Escape'){e.preventDefault();set('',true);}}
document.addEventListener('pointerdown',closeOutside,true);document.addEventListener('keydown',key);
m.mount(host,{view:function(){
var u=app.session.user,now=m.route.get();
if(now!==lastRoute){panel='';lastRoute=now;}
var n=u&&typeof u.newNotificationCount==='function'?u.newNotificationCount():0;
var msgRoute=u&&(route('messages')||route('messages.index')||route('byobu'));
return m('div.kz-shell',[m('nav.kz-shell-bar',{'aria-label':'KUZGUN hızlı erişim'},[
btn('nav','Menü','fas fa-bars'),m(C.Link,{href:H.homeHref()||'/',className:'kz-shell-brand'},[m('img',{src:'https://cdn.jsdelivr.net/gh/fatihtural06tr-max/kuzgun-theme@55c030005a1d5ef385f17dfb1675202e44793403/assets/logos/banner.png',alt:'KUZGUN',width:134,height:44}),m('span.kz-shell-brandtext','KUZGUN')]),
m('div.kz-shell-actions',[
u?btn('account','Hesabınız','fas fa-user',m(C.Avatar,{user:u})):Login?m('button.kz-shell-btn.kz-shell-login',{type:'button',onclick:function(){modal(Login);}},'Giriş'):null,
msgRoute?m(C.Link,{href:msgRoute,className:'kz-shell-btn',title:'Mesajlar','aria-label':'Mesajlar'},H.icon('far fa-envelope')):null,
u&&((NL&&app.notifications)||route('notifications'))?btn('alerts','Bildirimler','far fa-bell',[H.icon('far fa-bell'),n>0?m('span.kz-shell-count',n>99?'99+':n):null]):null,
route('index',{sort:'latest'})?m(C.Link,{href:route('index',{sort:'latest'}),className:'kz-shell-btn','aria-label':'Yeni mesajlar',title:'Yeni mesajlar'},H.icon('fas fa-bolt')):null,
Search?btn('search','Ara','fas fa-search'):null
])]),
panel?m('section.kz-shell-panel',{id:'kz-shell-panel',role:'region','aria-label':{nav:'Menü',account:'Hesabınız',alerts:'Bildirimler',search:'Arama'}[panel]},[
m('header.kz-shell-panelhead',[m('strong',{},{nav:'Menü',account:'Hesabınız',alerts:'Bildirimler',search:'Arama'}[panel]),m('button.kz-shell-btn',{type:'button','aria-label':'Kapat',onclick:function(){set('',true);}},H.icon('fas fa-times'))]),
panel==='nav'?nav(u):panel==='account'&&u?account(u):panel==='alerts'&&u?[NL&&app.notifications?m(NL,{state:app.notifications}):null,link('Tüm bildirimleri gör',route('notifications'),'far fa-bell',true),link('Bildirim tercihleri',route('settings'),'fas fa-cog',true)]:panel==='search'&&Search?m('div.kz-shell-search',m(Search)):null]):null
]);}});
document.documentElement.classList.add('kz-shell-ready');
}]);
})();
