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
    if(app.forum.attribute('canViewForum')) items.add('kzFeed',m('div.kz-activity',m(activity,{key:actorKey()})),110);
  });
  hook('core','forum/components/PostUser','userViewItems',function(items,user){
    const badge=insignia(user,true);
    if(badge && app.current?.matches?.('flarum/forum/components/DiscussionPage')) items.add('kzMember',badge,-10);
  });
  hook('core','forum/components/CommentPost','oninit',function(){this.subtree?.check?.(()=>paused)});
  hook('core','forum/components/CommentPost','sideItems',function(items){
    const badge=insignia(this.attrs.post.user(),true);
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
    items.add('kzBack',m(Link,{href:'/'},'Ana Sayfa'),200);
  });
  hook('core','forum/components/DiscussionComposer','headerItems',function(items){
    const len=Array.from(this.title()).length;
    items.add('kzLength',m('small.kz-count',{'data-outside':len<15||len>120?true:null,title:'Önerilen başlık uzunluğu 15–120 karakter'},len+' / 120'),-100);
  });
}
