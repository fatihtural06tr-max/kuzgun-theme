
/* KUZGUN TEMA v5.0 - Flarum 2.0.2 - yalnizca forum arayuzu, yonetim paneline dokunmaz */
(function () {
  'use strict';
  if (window.KUZGUN_V5) return;
  var KZ = (window.KUZGUN_V5 = { version: '7.0.0-obsidian-rc.14-dev', registered: false, booted: false, inited: false, feats: [], h: {} });
  var H = KZ.h;
  /* Moduller ozelliklerini buraya ekler. Cekirdek zaten calistiysa hemen uygular. */
  KZ.add = function (fns) {
    fns.forEach(function (f) {
      KZ.feats.push(f);
      if (KZ.inited) safe(f.name || 'feature', f);
    });
    if (KZ.inited) safe('redraw', function () { m.redraw(); });
  };

  function warn(where, e) {
    // Never log raw errors, response payloads, private content or credentials.
    if (window.console && console.warn) console.warn('[KUZGUN] ' + String(where).replace(/[^a-zA-Z0-9 _-]/g,'').slice(0,64) + ': işlem tamamlanamadı.');
  }
  function safe(where, fn, ctx, args) {
    try {
      return fn.apply(ctx, args || []);
    } catch (e) {
      warn(where, e);
    }
  }
  var bootTimer=null,bootAttempts=0,bootQueued=false;
  function canRegister() {
    return !!(window.app && window.flarum && flarum.reg && typeof flarum.reg.get === 'function' && app.initializers && typeof app.initializers.add === 'function' && app.search && app.discussions && app.composer);
  }
  function canRun() {
    return canRegister() && !!(app.forum && app.session && app.store && app.routes && window.m && typeof m.redraw==='function' && document.body && R('common/extend') && typeof R('common/extend').extend==='function');
  }
  function scheduleBoot() {
    if(KZ.booted||bootQueued)return;
    bootQueued=true;
    Promise.resolve().then(function(){
      bootQueued=false;
      if(KZ.booted)return;
      if(canRun()){
        if(bootTimer!==null){clearTimeout(bootTimer);bootTimer=null;}
        KZ.booted=true;
        safe('init',init);
        if(KZ.inited)safe('redraw',function(){m.redraw();});
        return;
      }
      if(bootAttempts<100&&bootTimer===null){
        bootAttempts++;
        bootTimer=setTimeout(function(){bootTimer=null;register();scheduleBoot();},100);
      }
    });
  }
  function register() {
    if(!canRegister())return false;
    if(!KZ.registered){
      KZ.registered=true;
      // Flarum initializers precede forum/session hydration. Defer until synchronous boot finishes.
      if(!app.forum)app.initializers.add('kuzgun-theme',scheduleBoot,-100);
    }
    scheduleBoot();
    return true;
  }
  /* ---------- ortak yardimcilar ---------- */
  var E, O, C = {};

  function R(id, ns) {
    try {
      if (!ns && typeof id === 'string' && id.indexOf('ext:') === 0 && typeof flarum.reg.namespaceAndIdFromPath === 'function') { var p = flarum.reg.namespaceAndIdFromPath(id); return flarum.reg.get(p[0],p[1]); }
      return flarum.reg.get(ns || 'core', id);
    } catch (e) {
      return undefined;
    }
  }
  function hasRoute(name) {
    return !!(app.routes && app.routes[name]);
  }
  function sameOriginURL(value, base, origin) {
    if(typeof value!=='string'||!value.trim()||/[\u0000-\u001f\u007f\\]/.test(value))return null;
    try{var u=new URL(value,base);return /^https?:$/.test(u.protocol)&&u.origin===origin&&!u.username&&!u.password?u:null;}catch(e){return null;}
  }
  function safeURL(value){return sameOriginURL(value,document.baseURI,window.location.origin);}
  // Flarum 2 BasicEditorDriver exposes its textarea as el; it has no getValue().
  function wrapSource(ed,open,close) {
    if(!ed||typeof open!=='string'||typeof close!=='string'||typeof ed.getSelectionRange!=='function'||typeof ed.insertBetween!=='function')return false;
    var field=ed.el;
    if(!field||field.tagName!=='TEXTAREA'||field.disabled||field.readOnly||!field.isConnected||typeof field.value!=='string')return false;
    var r=ed.getSelectionRange(),v=field.value;
    if(!Array.isArray(r)||r.length!==2||!r.every(Number.isFinite))return false;
    var s=Math.max(0,Math.min(v.length,Math.trunc(Math.min(r[0],r[1])))),e=Math.max(s,Math.min(v.length,Math.trunc(Math.max(r[0],r[1]))));
    ed.insertBetween(s,e,open+v.slice(s,e)+close);
    if(typeof ed.setSelectionRange==='function')ed.setSelectionRange(s+open.length,e+open.length);
    else field.setSelectionRange(s+open.length,e+open.length);
    return true;
  }
  function route(name, params) {
    if (!hasRoute(name)) return null;
    try {
      var value=app.route(name,params||{});return safeURL(value)?value:null;
    } catch (e) {
      return null;
    }
  }
  function messageLinks(user) {
    if(!user)return [];
    var links=[];
    var direct=route('messages')||route('messages.index');
    var privateDiscussions=route('byobuPrivate');
    if(direct)links.push({label:'Mesajlar',href:direct,icon:'far fa-envelope'});
    if(privateDiscussions&&privateDiscussions!==direct)links.push({label:'Özel tartışmalar',href:privateDiscussions,icon:'fas fa-lock'});
    return links;
  }
  function safeProfileSegment(value) {
    if(typeof value!=='string'||!value||value.length>160||value==='.'||value==='..'||/[\\/%?#\u0000-\u0020\u007f]/.test(value))return null;
    try{return encodeURIComponent(value);}catch(e){return null;}
  }
  function safeRecordId(value){return (typeof value==='string'||typeof value==='number')&&/^[1-9][0-9]{0,18}$/.test(String(value))?String(value):null;}
  function publicActivity(d,byobuEnabled,tagsEnabled) {
    try{return publicActivityModel(d,byobuEnabled,tagsEnabled);}catch(e){return false;}
  }
  function publicActivityModel(d,byobuEnabled,tagsEnabled) {
    if(!d||typeof d.isHidden==='function'&&d.isHidden()!==false||typeof d.isApproved==='function'&&d.isApproved()!==true)return false;
    // If Byobu is registered, require an explicit public status. Missing data fails closed.
    if(byobuEnabled||typeof d.isPrivateDiscussion==='function'){
      if(typeof d.isPrivateDiscussion!=='function'||d.isPrivateDiscussion()!==false)return false;
    }
    if(typeof d.isPrivate==='function'&&d.isPrivate()!==false)return false;
    if(tagsEnabled||typeof d.tags==='function'){
      if(typeof d.tags!=='function')return false;
      var tags=d.tags();if(!Array.isArray(tags))return false;
      // A missing, restricted or hidden tag (including its parent) is not suitable for the public showcase.
      var safeTag=function(t){return !!t&&typeof t.isRestricted==='function'&&t.isRestricted()===false&&typeof t.isHidden==='function'&&t.isHidden()===false;};
      for(var i=0;i<tags.length;i++){
        var tag=tags[i];if(!safeTag(tag)||typeof tag.parent!=='function')return false;
        var parent=tag.parent();if(parent!==false&&parent!==null&&!safeTag(parent))return false;
        if(typeof tag.isChild==='function'&&tag.isChild()===true&&!safeTag(parent))return false;
      }
    }
    return true;
  }
  function observeNativeSave(original,ctx,args,onSaved) {
    var snapshot=null;
    try{
      var data=args[0],user=app.session&&app.session.user;
      var isNew=ctx&&typeof ctx.id==='function'&&!ctx.id();
      var like=!!(data&&typeof data.isLiked==='boolean');
      if(user&&(isNew||like))snapshot={actor:String(user.id()),like:like};
    }catch(e){}
    // The original save runs exactly once, regardless of optional enhancement errors.
    var result=original.apply(ctx,args);
    if(snapshot&&result&&typeof result.then==='function'){
      Promise.resolve(result).then(function(post){
        var user=app.session&&app.session.user;
        if(!user||String(user.id())!==snapshot.actor)return;
        onSaved(post,snapshot);
      }).catch(function(){});
    }
    return result;
  }
  function cardBounds(rect, viewport, height) {
    var x=Number.isFinite(viewport.left)?viewport.left:0,y=Number.isFinite(viewport.top)?viewport.top:0;
    var vw=Math.max(0,viewport.width),vh=Math.max(0,viewport.height);
    var width=Math.min(360,Math.max(0,vw-16)),maxHeight=Math.max(0,vh-16);
    var h=Math.min(Math.max(0,height),maxHeight);
    var left=Math.max(x+8,Math.min(rect.left,x+vw-width-8));
    var top=rect.bottom+8;
    if(top+h>y+vh-8&&rect.top-h-8>=y+8)top=rect.top-h-8;
    top=Math.max(y+8,Math.min(top,y+vh-h-8));
    return {left:Math.round(left),top:Math.round(top),width:Math.round(width),maxHeight:Math.round(maxHeight)};
  }
  function pruneTimes(map,now,ttl,limit) {
    Object.keys(map).forEach(function(k){if(!Number.isFinite(map[k])||now-map[k]>=ttl)delete map[k];});
    var keys=Object.keys(map).sort(function(a,b){return map[a]-map[b];});
    while(keys.length>limit)delete map[keys.shift()];
  }
  function mutationTouches(record,selector) {
    function match(node){return !!(node&&node.nodeType===1&&((node.matches&&node.matches(selector))||(node.querySelector&&node.querySelector(selector))));}
    var target=record.target,el=target&&target.nodeType===1?target:target&&target.parentElement;
    if(el&&el.closest&&el.closest(selector))return true;
    if(record.type!=='childList')return false;
    return Array.from(record.addedNodes||[]).some(match)||Array.from(record.removedNodes||[]).some(match);
  }
  function safeAccent(value) {
    return typeof value==='string'&&/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(value.trim())?value.trim():null;
  }
  function memberRankLabel(value) {
    if(typeof value!=='string'||!value.trim())return false;
    var name=value.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('tr-TR').replace(/ı/g,'i').replace(/[^a-z0-9]+/g,' ').trim();
    return ['caylak','nefer','akinci','yavuz','kidemli kuzgun','serdar','basbug'].indexOf(name)>=0;
  }
  function topicPrefix(tag) {
    if(!tag||typeof tag.name!=='function'||typeof tag.slug!=='function'||typeof tag.isPrimary!=='function'||tag.isPrimary()!==false||typeof tag.isRestricted!=='function'||tag.isRestricted()!==false||typeof tag.isHidden!=='function'||tag.isHidden()!==false)return null;
    var name=String(tag.name()||'').normalize('NFC').trim().toLocaleLowerCase('tr-TR');
    var slug=tag.slug();if(typeof slug!=='string'||!slug.trim())return null;
    var types=[['rehber','guide'],['soru-cevap','question'],['çözüldü','solved'],['kaynak önerisi','resource'],['laboratuvar','lab'],['ctf','ctf']];
    var match=types.find(function(x){return x[0]===name;});
    return match?{name:tag.name(),slug:slug,kind:match[1]}:null;
  }
  function moderationLink(user) {
    return user&&app.forum.attribute('canViewFlags')===true?route('flags'):null;
  }
  function homeHref() {
    var names = Object.keys(app.routes || {});
    for (var i = 0; i < names.length; i++) if (app.routes[names[i]].path === '/') return route(names[i]);
    return route('index');
  }
  function num(v) {
    return typeof v === 'number' && isFinite(v) ? v : null;
  }
  function fmt(n) {
    try {
      return n.toLocaleString('tr-TR');
    } catch (e) {
      return String(n);
    }
  }
  function isPhone() {
    try {
      return app.screen() === 'phone';
    } catch (e) {
      return window.innerWidth < 768;
    }
  }
  function userGroups(user) {
    var groups = (user && user.groups && user.groups()) || [];
    return (Array.isArray(groups) ? groups : []).filter(function (g) {
      return g && typeof g.id === 'function' && typeof g.nameSingular === 'function' && ['2','3'].indexOf(String(g.id())) === -1;
    });
  }
  function memberGroupName() {
    var g = app.store.getById('groups', '3');
    return g ? g.nameSingular() : null;
  }
  function userRanks(user) {
    try {
      var r = user && user.ranks && user.ranks();
      return Array.isArray(r) ? r.filter(Boolean) : [];
    } catch (e) {
      return [];
    }
  }
  function primaryTag(d) {
    var tags = d && typeof d.tags === 'function' ? d.tags() : [];
    tags = Array.isArray(tags) ? tags.filter(Boolean) : [];
    var child = tags.find(function (t) { return typeof t.parent === 'function' && !!t.parent(); });
    var prim = tags.find(function (t) { return typeof t.isPrimaryParent === 'function' ? t.isPrimaryParent() : typeof t.position === 'function' && Number.isFinite(t.position()); });
    return child || prim || null;
  }
  function parentTag(tag) {
    var p = tag && tag.parent && tag.parent();
    return p || null;
  }

  /* ---------- baslatma ---------- */
  function init() {
    var ext = R('common/extend');
    if (!ext || !ext.extend) return warn('init', 'extend bulunamadi');
    // Isolate theme-only callback failures without replacing native return values.
    E = function(target,methods,callback){
      return ext.extend(target,methods,function(){
        return safe('theme-hook',callback,this,Array.prototype.slice.call(arguments));
      });
    };
    O = ext.override;
    H.E = E;
    H.O = O;
    C.Component = R('common/Component');
    C.LinkButton = R('common/components/LinkButton');
    C.Button = R('common/components/Button');
    C.Link = R('common/components/Link');
    C.Avatar = R('common/components/Avatar');
    C.Icon = R('common/components/Icon');
    C.Separator = R('common/components/Separator');
    C.Dropdown = R('common/components/Dropdown');
    C.Modal = R('common/components/FormModal') || R('common/components/Modal');
    C.Tooltip = R('common/components/Tooltip');
    C.LoadingIndicator = R('common/components/LoadingIndicator');
    C.ItemList = R('common/utils/ItemList');
    C.listItems = R('common/helpers/listItems');
    C.humanTime = R('common/helpers/humanTime');
    C.username = R('common/helpers/username');
    C.UserCard = R('forum/components/UserCard');
    C.DiscussionControls = R('forum/utils/DiscussionControls');

    document.documentElement.classList.add('kz-v5','kz-obsidian');

    KZ.inited = true;
    KZ.feats.forEach(function (f) {
      safe(f.name || 'feature', f);
    });
  }

  function icon(name) {
    return C.Icon ? m(C.Icon, { name: name }) : m('i', { className: 'icon ' + name, 'aria-hidden': 'true' });
  }

  /* modullerin kullanacagi ortak yardimcilar */
  H.C = C;
  H.warn = warn;
  H.safe = safe;
  H.R = R;
  H.hasRoute = hasRoute;
  H.route = route;
  H.messageLinks = messageLinks;
  H.publicActivity = publicActivity;
  H.safeProfileSegment = safeProfileSegment;
  H.safeRecordId = safeRecordId;
  H.topicPrefix = topicPrefix;
  H.safeAccent = safeAccent;
  H.mutationTouches = mutationTouches;
  H.cardBounds = cardBounds;
  H.observeNativeSave = observeNativeSave;
  H.pruneTimes = pruneTimes;
  H.memberRankLabel = memberRankLabel;
  H.moderationLink = moderationLink;
  H.safeURL = safeURL;
  H.wrapSource = wrapSource;
  H.homeHref = homeHref;
  H.num = num;
  H.fmt = fmt;
  H.isPhone = isPhone;
  H.userGroups = userGroups;
  H.memberGroupName = memberGroupName;
  H.userRanks = userRanks;
  H.primaryTag = primaryTag;
  H.parentTag = parentTag;
  H.icon = icon;

  register();
  scheduleBoot();

})();

;

/* KUZGUN TEMA v5.0 - modul: gezinme (cekirdek modulden SONRA gelmeli) */
(function () {
  'use strict';
  var KZ = window.KUZGUN_V5;
  if (!KZ || !KZ.add || KZ['mod_gezinme']) return;
  KZ['mod_gezinme'] = true;
  var H = KZ.h, C = H.C;
  var warn = H.warn, safe = H.safe, R = H.R, hasRoute = H.hasRoute, route = H.route, homeHref = H.homeHref, num = H.num, fmt = H.fmt, isPhone = H.isPhone, userGroups = H.userGroups, memberGroupName = H.memberGroupName, userRanks = H.userRanks, primaryTag = H.primaryTag, parentTag = H.parentTag, icon = H.icon;
  function E() { return H.E.apply(null, arguments); }
  function O() { return H.O.apply(null, arguments); }

  /* ---------- 1) ust gezinme ---------- */
  function featNav() {
    var HP = R('forum/components/HeaderPrimary');
    if (!HP || !C.LinkButton) return;
    E(HP.prototype, 'items', function (items) {
      safe('nav', function () {
        function add(key, ic, label, href, prio) {
          if (!href || items.has(key)) return;
          items.add(key, m(C.LinkButton, { href: href, icon: ic, className: 'Button Button--link kz-navLink' }, label), prio);
        }
        add('kzHome', 'fas fa-home', 'Ana Sayfa', homeHref(), 100);
        add('kzCategories', 'fas fa-th-list', 'Kategoriler', route('tags'), 90);
        add('kzNewPosts', 'far fa-comments', 'Yeni Mesajlar', route('index', { sort: 'latest' }), 80);
        add('kzNewTopics', 'far fa-file-alt', 'Yeni Konular', route('index', { sort: 'newest' }), 70);
        if (app.forum.attribute('canViewUserDirectory')) add('kzMembers', 'fas fa-users', 'Üyeler', route('fof_user_directory'), 60);
        /* The chat extension provides its own native HeaderSecondary entry. */
      });
    });
  }

  /* ---------- 2) hesap menusu ---------- */
  function featSession() {
    var SD = R('forum/components/SessionDropdown');
    if (!SD || !C.LinkButton) return;
    E(SD.prototype, 'items', function (items) {
      safe('session', function () {
        var u = app.session.user;
        if (!u) return;
        /* app.route() kendisine verilen nesneyi tuketir: her cagriya taze nesne */
        var p = function () { return { username: u.slug() }; };
        function link(key, ic, label, href, prio, extra) {
          if (!href) return;
          var attrs = { href: href, icon: ic };
          if (extra) for (var k in extra) attrs[k] = extra[k];
          var vnode = m(C.LinkButton, attrs, label);
          if (items.has(key)) {
            items.setContent(key, vnode);
            items.setPriority(key, prio);
          } else items.add(key, vnode, prio);
        }
        link('profile', 'fas fa-user', 'Profilim', app.route.user(u), 100);
        link('settings', 'fas fa-cog', 'Hesap ayarlarım', route('settings'), 90);
        if (u.attribute('canEditSignature') || u.attribute('canHaveSignature')) link('kzSignature', 'fas fa-signature', 'İmza', route('user.signature', p()), 80);
        link('kzFollowedUsers', 'fas fa-user-friends', 'Takip edilen kullanıcılar', route('user.followedUsers', p()), 70);
        link('kzFollowedTags', 'fas fa-tags', 'Takip edilen kategoriler', route('following'), 60);
        link('kzNotifPrefs', 'fas fa-bell', 'Bildirim tercihleri', route('settings'), 50, {
          onclick: function () {
            KZ.scrollToNotif = true;
          },
        });
        link('kzSecurity', 'fas fa-shield-alt', 'Güvenlik', route('user.security', p()), 40);
      });
    });
  }

  function featSettings() {
    E('flarum/forum/components/SettingsPage', 'oncreate', function () {
      if (!KZ.scrollToNotif) return;
      KZ.scrollToNotif = false;
      var tries = 0;
      (function go() {
        var el = document.querySelector('.NotificationGrid, .Settings-notifications');
        if (el) {
          var top = el.getBoundingClientRect().top + window.pageYOffset - 70;
          window.scrollTo(0, top);
        } else if (++tries < 20) setTimeout(go, 100);
      })();
    });
  }

  /* ---------- 3) Son Aktiviteler ---------- */
  var ACT_TTL = 60000;
  var actCache = Object.create(null);
  var actInflight = Object.create(null);
  var actActor = null, actGeneration = 0;
  var ACT_TABS = [
    { key: 'posts', label: 'Yeni Mesajlar', icon: 'far fa-comments', sort: '-lastPostedAt', limit: 10, by: 'lastPostedAt' },
    { key: 'topics', label: 'Yeni Konular', icon: 'far fa-file-alt', sort: '-createdAt', limit: 10, by: 'createdAt' },
    { key: 'popular', label: 'Popüler', icon: 'fas fa-fire', sort: '-commentCount', limit: 10 },
    {
      key: 'unanswered', label: 'Yanıtsız', icon: 'far fa-question-circle', sort: 'commentCount,-createdAt', limit: 20, by: 'createdAt',
      filter: function (d) { return (d.commentCount() || 0) <= 1; },
    },
  ];
  KZ.activityTab = 'posts';

  function activityActor() {
    return app.session.user ? 'member:'+String(app.session.user.id()) : 'guest';
  }
  function syncActivityActor() {
    var next=activityActor();
    if(next!==actActor){actActor=next;actGeneration++;actCache=Object.create(null);actInflight=Object.create(null);}
    return actGeneration;
  }
  function actKey(tab) {
    syncActivityActor();
    return actActor + ':' + tab.key;
  }
  function activityError(error) {
    var status=error&&Number.isInteger(error.status)&&error.status>=400&&error.status<=599?error.status:'network';
    return {at:Date.now(),ids:[],error:status,retryAt:Date.now()+(status===429?30000:5000)};
  }
  function loadActivity(tab, force) {
    var key = actKey(tab),generation=actGeneration;
    var c = actCache[key];
    if (!force && c && !c.error && Date.now() - c.at < ACT_TTL) return Promise.resolve(c);
    if (actInflight[key]) return actInflight[key];
    if(typeof navigator!=='undefined'&&navigator.onLine===false){
      actCache[key]={at:Date.now(),ids:[],error:'offline',retryAt:0};
      return Promise.resolve(actCache[key]);
    }
    if(c&&c.error&&c.retryAt>Date.now())return Promise.resolve(c);
    var params = { sort: tab.sort, page: { limit: tab.limit }, include: hasRoute('tag')?'user,lastPostedUser,tags,tags.parent':'user,lastPostedUser' };
    var request;
    try{request=app.store.find('discussions',params,undefined,{errorHandler:function(){}});}
    catch(e){request=Promise.reject(e);}
    actInflight[key] = Promise.resolve(request)
      .then(function (list) {
        if(syncActivityActor()!==generation)return null;
        var arr = Array.prototype.slice.call(list || []).filter(function(d){return H.publicActivity(d,hasRoute('byobuPrivate'),hasRoute('tag'));});
        if (tab.filter) arr = arr.filter(tab.filter);
        if (tab.by) {
          arr.sort(function (a, b) {
            var x = a[tab.by]() || 0, y = b[tab.by]() || 0;
            return y - x;
          });
        }
        actCache[key] = { at: Date.now(), ids: arr.slice(0, 10).map(function (d) { return d.id(); }), error: null };
        return actCache[key];
      })
      .catch(function (e) {
        if(syncActivityActor()!==generation)return null;
        actCache[key] = activityError(e);
        return actCache[key];
      })
      .then(function (res) {
        if(syncActivityActor()===generation)delete actInflight[key];
        m.redraw();
        return res;
      });
    return actInflight[key];
  }

  function activityFallback(tab) {
    var sort={posts:'latest',topics:'newest',popular:'top',unanswered:'latest'}[tab.key];
    return sort?route('index',{sort:sort}):null;
  }
  function makeActivityComponent() {
    if (!C.Component||!C.Link||!C.Avatar||!C.username||!C.humanTime||!app.store||typeof app.store.find!=='function') return null;
    var Comp = C.Component;
    class KzActivity extends Comp {
      oninit(vnode) {
        super.oninit(vnode);
        this.tab = ACT_TABS.filter(function (t) { return t.key === KZ.activityTab; })[0] || ACT_TABS[0];
        this.activityGeneration=syncActivityActor();
        loadActivity(this.tab, false);
      }
      oncreate(vnode){
        super.oncreate(vnode);
        var self=this;
        this.onNetworkReturn=function(){
          var state=actCache[actKey(self.tab)];
          if(state&&state.error==='offline')loadActivity(self.tab,true);
        };
        window.addEventListener('online',this.onNetworkReturn);
      }
      onremove(vnode){
        if(this.onNetworkReturn)window.removeEventListener('online',this.onNetworkReturn);
        super.onremove(vnode);
      }
      onupdate(vnode){
        super.onupdate(vnode);
        var generation=syncActivityActor();
        if(this.activityGeneration!==generation){this.activityGeneration=generation;loadActivity(this.tab,false);}
      }
      select(tab) {
        this.tab = tab;
        KZ.activityTab = tab.key;
        loadActivity(tab, false);
      }
      view() {
        var self = this;
        var tab = this.tab;
        var key = actKey(tab);
        var state = actCache[key];
        var loading = !!actInflight[key];
        var body;
        if (loading && (!state || state.error)) body = m('div.kz-act-state', C.LoadingIndicator ? m(C.LoadingIndicator, { size: 'small', display: 'inline' }) : 'Yükleniyor…');
        else if (state && state.error) {
          body = m('div.kz-act-state.kz-act-error', [
            icon('fas fa-exclamation-triangle'),
            m('span', state.error === 'offline' ? ' İnternet bağlantısı yok.' : state.error === 'network' ? ' Bağlantı kurulamadı. 5 saniye sonra yeniden deneyin.' : state.error === 429 ? ' Çok sık istek gönderildi. 30 saniye sonra yeniden deneyin.' : ' Etkinlikler yüklenemedi (' + state.error + ').'),
            m('button.Button.Button--link.kz-act-retry', { type: 'button', onclick: function () { loadActivity(tab, true); } }, 'Tekrar dene'),
          ]);
        } else if (state) {
          var rows = state.ids
            .map(function (id) { return app.store.getById('discussions', id); })
            .filter(function(d){return H.publicActivity(d,hasRoute('byobuPrivate'),hasRoute('tag'));});
          body = rows.length
            ? m('ol.kz-act-list', rows.map(function (d) { return self.row(d, tab); }))
            : m('div.kz-act-state', [
              m('span',tab.key === 'unanswered' ? 'Gösterilebilecek yanıt bekleyen konu yok.' : 'Gösterilebilecek genel etkinlik yok.'),
              activityFallback(tab)&&C.Link?m(C.Link,{href:activityFallback(tab),className:'kz-act-native-link'},'İzinli konuları forum listesinde aç'):null
            ]);
        } else body = m('div.kz-act-state', '');

        return m('section.kz-activity', { 'aria-label': 'Son Aktiviteler' }, [
          m('header.kz-act-head', [
            m('h2.kz-act-title', [icon('fas fa-bolt'), ' Son Aktiviteler']),
            m('button.Button.Button--icon.Button--link.kz-act-refresh', {
              type: 'button', 'aria-label': 'Yenile', title: 'Yenile', disabled: loading,
              onclick: function () { loadActivity(tab, true); },
            }, icon(loading ? 'fas fa-circle-notch fa-spin' : 'fas fa-sync-alt')),
          ]),
          m('div.kz-act-tabs', { role: 'group', 'aria-label':'Aktivite türü' }, ACT_TABS.map(function (t) {
            var on = t.key === tab.key;
            return m('button.kz-act-tab', {
              type: 'button', 'aria-pressed': on ? 'true' : 'false', className: on ? 'is-active' : '',
              onclick: function () { self.select(t); },
            }, [icon(t.icon), m('span', t.label)]);
          })),
          m('div.kz-act-body', { 'aria-busy': loading ? 'true' : 'false' }, body),
          m('div.kz-act-status',{role:'status'},loading?'Aktiviteler güncelleniyor…':state&&!state.error?'Son güncelleme: '+new Date(state.at).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'}):''),
        ]);
      }
      row(d, tab) {
        var isPosts = tab.key === 'posts';
        var user = isPosts ? d.lastPostedUser() : d.user();
        var time = isPosts ? d.lastPostedAt() : d.createdAt();
        var href = isPosts && d.lastPostNumber() ? app.route.discussion(d, d.lastPostNumber()) : app.route.discussion(d);
        var tag = primaryTag(d);
        var replies = Math.max(0, (d.commentCount() || 1) - 1);
        var unread = d.isUnread && d.isUnread();
        return m('li.kz-act-row', { key: d.id(), className: unread ? 'is-unread' : '' }, [
          user
            ? m(C.Link, { href: app.route.user(user), className: 'kz-act-av', 'data-kz-card': user.slug(), 'aria-label': user.displayName() }, m(C.Avatar, { user: user }))
            : m('span.kz-act-av', m(C.Avatar, { user: null })),
          m('div.kz-act-main', [
            m(C.Link, { href: href, className: 'kz-act-topic' }, [d.isSticky && d.isSticky() ? m('span.kz-flag', { title: 'Sabit' }, icon('fas fa-thumbtack')) : null, d.title()]),
            m('div.kz-act-meta', [
              tag ? m(C.Link, { href: route('tag', { tags: tag.slug() }), className: 'kz-act-cat' }, tag.name()) : null,
              m('span.kz-act-user', C.username(user)),
              time ? m('span.kz-act-time', C.humanTime(time)) : null,
            ]),
          ]),
          m('div.kz-act-count', { title: isPosts || tab.key !== 'popular' ? 'Yanıt sayısı' : 'Yanıt sayısı (en çok)' }, [m('b', fmt(replies)), m('span', 'yanıt')]),
        ]);
      }
    }
    return KzActivity;
  }

  function featQuickFilters() {
    var Index=R('forum/components/IndexPage');
    if(!Index||!C.Button||!Index.prototype.contentItems)return;
    E(Index.prototype,'contentItems',function(items){
      var current=app.current&&app.current.get('routeName');
      if(['index','tag'].indexOf(current)<0||items.has('kzQuickFilters')||!app.discussions||!app.search||!app.search.state)return;
      var state=app.search.state;
      if(typeof state.params!=='function'||typeof state.changeSort!=='function'||typeof state.defaultSort!=='function'||typeof app.discussions.sortMap!=='function')return;
      var params=state.params(),sortMap=app.discussions.sortMap(),selected=params.sort||state.defaultSort();
      var choices=[['latest','Son mesajlar','far fa-comments'],['newest','Yeni konular','far fa-file-alt'],['top','En çok yanıt','fas fa-fire'],['oldest','En eskiler','far fa-clock']];
      if(params.q)choices.unshift(['relevance','İlgililik','fas fa-search']);
      choices.push(['az','A–Z','fas fa-sort-alpha-down'],['za','Z–A','fas fa-sort-alpha-up']);
      choices=choices.filter(function(x){return Object.prototype.hasOwnProperty.call(sortMap,x[0]);});
      if(!choices.length)return;
      items.add('kzQuickFilters',m('nav.kz-quick-filters',{'aria-label':'Konu sıralaması'},choices.map(function(x){return m('button.kz-quick-filter',{type:'button',key:x[0],className:selected===x[0]?'active':'','aria-pressed':String(selected===x[0]),onclick:function(){if(selected!==x[0])state.changeSort(x[0]);}},[icon(x[2]),m('span',x[1])]);})),95);
    });
  }
  function featPrefixFilters() {
    var Index=R('forum/components/IndexPage');
    if(!Index||!C.Link||!Index.prototype.contentItems||!hasRoute('tag'))return;
    E(Index.prototype,'contentItems',function(items){
      var current=app.current&&app.current.get('routeName');
      if(['index','tag'].indexOf(current)<0||items.has('kzPrefixFilters')||!app.store||!app.search||!app.search.state)return;
      if(typeof app.search.state.params!=='function')return;
      var params=app.search.state.params();if(!params)return;
      // Global tag shortcuts are not category intersections; avoid silently dropping a search or category.
      if(params.q||Object.keys(params.filter||{}).length)return;
      var activeTag=typeof app.currentTag==='function'?app.currentTag():null;
      var active=H.topicPrefix(activeTag);
      if(current==='tag'&&!active)return;
      var seen=new Set(),choices=[];
      (app.store.all('tags')||[]).forEach(function(tag){
        var p=H.topicPrefix(tag);if(!p||seen.has(p.kind))return;
        var href=route('tag',{tags:p.slug});if(!href)return;
        seen.add(p.kind);choices.push({prefix:p,href:href});
      });
      if(!choices.length)return;
      var reset=route('index');
      items.add('kzPrefixFilters',m('section.kz-prefix-panel',[
        m('h3.kz-prefix-title','Konu türleri'),
        m('div.kz-prefix-links',[
          reset?m(C.Link,{href:reset,className:'kz-prefix-link'+(!active?' active':''),'aria-current':!active?'page':undefined},'Tümü'):null,
          ...choices.map(function(x){var on=!!active&&x.prefix.slug===active.slug;return m(C.Link,{key:x.prefix.slug,href:x.href,className:'kz-prefix-link kz-prefix-'+x.prefix.kind+(on?' active':''),'aria-current':on?'page':undefined},x.prefix.name);})
        ])
      ]),94);
    });
  }
  function featActivity() {
    var Activity = makeActivityComponent();
    if (!Activity) return;
    E('ext:fof/categories/forum/components/CategoriesPage', 'contentItems', function (items) {
      if (!items.has('kzActivity')) items.add('kzActivity', m(Activity), 200);
    });
  }

  KZ.add([featNav, featSession, featSettings, featActivity, featQuickFilters, featPrefixFilters]);
})();

;

/* KUZGUN TEMA v5.0 - modul: konu (cekirdek modulden SONRA gelmeli) */
(function () {
  'use strict';
  var KZ = window.KUZGUN_V5;
  if (!KZ || !KZ.add || KZ['mod_konu']) return;
  KZ['mod_konu'] = true;
  var H = KZ.h, C = H.C;
  var warn = H.warn, safe = H.safe, R = H.R, hasRoute = H.hasRoute, route = H.route, homeHref = H.homeHref, num = H.num, fmt = H.fmt, isPhone = H.isPhone, userGroups = H.userGroups, memberGroupName = H.memberGroupName, userRanks = H.userRanks, primaryTag = H.primaryTag, parentTag = H.parentTag, icon = H.icon;
  function E() { return H.E.apply(null, arguments); }
  function O() { return H.O.apply(null, arguments); }

  /* ---------- 4) konu listesi ---------- */
  function featDiscussionList() {
    var DLI = R('forum/components/DiscussionListItem');
    if (!DLI) return;
    E(DLI.prototype, 'statsItems', function (items) {
      if (isPhone()) return;
      var d = this.attrs.discussion;
      if (!d) return;
      var u = d.lastPostedUser();
      var t = d.lastPostedAt();
      if (!t) return;
      items.add('kzLast', m('div.kz-dl-last', [
        u ? m(C.Link, { href: app.route.user(u), className: 'kz-dl-lastAv', 'data-kz-card': u.slug(), tabindex: -1 }, m(C.Avatar, { user: u })) : m('span.kz-dl-lastAv', m(C.Avatar, { user: null })),
        m('div.kz-dl-lastText', [
          m(C.Link, { href: app.route.discussion(d, d.lastPostNumber() || 1), className: 'kz-dl-lastTime' }, C.humanTime(t)),
          m('span.kz-dl-lastUser', C.username(u)),
        ]),
      ]), 60);
    });
  }

  /* ---------- 5) konu basligi: breadcrumb + baslatan ---------- */
  function featHero() {
    var DH = R('forum/components/DiscussionHero');
    if (!DH) return;
    E(DH.prototype, 'items', function (items) {
      var d = this.attrs.discussion;
      if (!d) return;
      var crumbs = [m(C.Link, { href: homeHref() }, [icon('fas fa-home'), m('span.kz-sr', 'Ana Sayfa')])];
      var tag = primaryTag(d);
      var parent = parentTag(tag);
      if (parent) crumbs.push(m(C.Link, { href: route('tag', { tags: parent.slug() }) }, parent.name()));
      if (tag) crumbs.push(m(C.Link, { href: route('tag', { tags: tag.slug() }) }, tag.name()));
      var list = [];
      crumbs.forEach(function (c, i) {
        if (i) list.push(m('span.kz-crumb-sep', { 'aria-hidden': 'true' }, '›'));
        list.push(c);
      });
      items.add('kzCrumbs', m('nav.kz-crumbs', { 'aria-label': 'Konum' }, list), 20);
      /* Keep native tag labels: secondary topic tags are not represented by breadcrumbs. */
      var u = d.user();
      var replies = Math.max(0, (d.commentCount() || 1) - 1);
      items.add('kzByline', m('div.kz-byline', [
        u ? m(C.Link, { href: app.route.user(u), className: 'kz-byline-av', 'data-kz-card': u.slug() }, m(C.Avatar, { user: u })) : null,
        m('span', ['Başlatan ', m('strong', C.username(u))]),
        m('span.kz-dot', '·'),
        C.humanTime(d.createdAt()),
        m('span.kz-dot', '·'),
        m('span', fmt(replies) + ' yanıt'),
      ]), -10);
    });
  }

  /* ---------- 6) gonderiler: XF kullanici paneli ---------- */
  function groupBadges(user) {
    var groups = userGroups(user);
    if (!groups.length) {
      var mg = user ? memberGroupName() : null;
      return mg ? [m('span.kz-ut', mg)] : [];
    }
    return groups.map(function (g) {
      var color = H.safeAccent(g.color && g.color());
      return m('span.kz-ut.kz-ut--group', { style: color ? { '--kz-group': color } : null, 'data-kz-group-id':String(g.id()) }, [g.icon && g.icon() ? icon(g.icon()) : null, ' ', g.nameSingular()]);
    });
  }
  function rankBadges(user) {
    return userRanks(user).filter(function(r){return r&&typeof r.name==='function'&&H.memberRankLabel(r.name());}).map(function (r) {
      var color = H.safeAccent(r.color && r.color());
      return m('span.kz-rank', { style: color ? { '--kz-rank': color } : null }, r.name());
    });
  }
  function userStats(user) {
    if (!user) return [];
    var out = [];
    var joined = user.joinTime && user.joinTime();
    if (joined instanceof Date && Number.isFinite(joined.getTime())) out.push(['Katılım', joined.toLocaleDateString('tr-TR', { month: 'short', year: 'numeric' })]);
    var cc = num(user.commentCount && user.commentCount());
    if (cc !== null) out.push(['Mesaj', fmt(cc)]);
    if (app.forum.attribute('gamificationExtensionEnabled')) {
      var pts = num(user.attribute('points'));
      if (pts !== null) out.push(['Puan', fmt(pts)]);
    }
    return out;
  }
  function shareLink(url, title) {
    var destination=H.safeURL(url);if(!destination)return;
    // Share only an explicit native post URL, never current query strings, fragments or user data.
    destination.search='';destination.hash='';url=destination.href;
    if (navigator.share) {
      navigator.share({ title: title, url: url }).catch(function () {});
      return;
    }
    var done = function () { app.alerts.show({ type: 'success' }, 'Bağlantı kopyalandı.'); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(url).then(done, function () { window.prompt('Bağlantı:', url); });
    else window.prompt('Bağlantı:', url);
  }

  function featPosts() {
    var CP = R('forum/components/CommentPost');
    if (!CP) return;
    E(CP.prototype, 'sideItems', function (items) {
      if (isPhone()) return;
      var post = this.attrs.post;
      var user = post && post.user();
      if (!user) return;
      var stats = userStats(user);
      items.add('kzUser', m('div.kz-pu', [
        m(C.Link, { href: app.route.user(user), className: 'kz-pu-name', 'data-kz-card': user.slug() }, C.username(user)),
        m('div.kz-pu-titles', groupBadges(user).concat(rankBadges(user))),
        stats.length ? m('dl.kz-pu-stats', stats.map(function (s) { return [m('dt', s[0]), m('dd', s[1])]; })) : null,
      ]), 50);
    });
    E(CP.prototype, 'headerItems', function (items) {
      var post = this.attrs.post;
      if (!post) return;
      var user = post.user();
      if (user) items.add('kzUserMeta', m('div.kz-pu-inline', groupBadges(user).concat(rankBadges(user))), 90);
      var d = post.discussion();
      var destination=H.safeURL(app.route.post(post));
      var shareable=H.publicActivity(d,hasRoute('byobuPrivate'),hasRoute('tag'))&&!(post.isHidden&&post.isHidden()!==false)&&!(post.isApproved&&post.isApproved()!==true);
      var url=destination?destination.href:null;
      var shareSession=app.session,shareUser=shareSession&&shareSession.user;
      items.add('kzPostNumber', m('div.kz-postref', [
        shareable&&url?m('button.Button.Button--icon.Button--link.kz-share', {
          type: 'button', 'aria-label': 'Paylaş', title: 'Paylaş',
          onclick: function (e) { e.preventDefault(); if(app.session===shareSession&&app.session.user===shareUser&&H.publicActivity(d,hasRoute('byobuPrivate'),hasRoute('tag'))&&!(post.isHidden&&post.isHidden()!==false)&&!(post.isApproved&&post.isApproved()!==true))shareLink(url, 'KUZGUN — gönderi'); },
        }, icon('fas fa-share-alt')):null,
        url?m('a.kz-postnum', { href: url, title: 'Gönderi bağlantısı', onclick: function (e) {
          if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
          e.preventDefault();
          m.route.set(url);
        } }, '#' + post.number()):null,
      ]), -100);
    });
    E(CP.prototype, 'actionItems', function (items) {
      var post = this.attrs.post;
      var d = post && post.discussion();
      if (!d || !C.DiscussionControls || items.has('reply') || items.has('kzReply')) return;
      if (post.isHidden && post.isHidden()) return;
      if (app.session.user && !(d.canReply && d.canReply())) return;
      items.add('kzReply', m(C.Button, {
        className: 'Button Button--link kz-replyBtn', icon: 'fas fa-reply',
        onclick: function () { C.DiscussionControls.replyAction.call(d, true, false).catch(function () {}); },
      }, 'Yanıtla'), -50);
    });
  }

  /* ---------- 7) uye karti (tek kart) ---------- */
  var card = { host: null, user: null, anchor: null, open: false, hoverT: 0, leaveT: 0, scrollY: 0, fetched: Object.create(null), requests: Object.create(null), pendingAnchor:null, requestToken:0, route:'', actor:null, generation:0 };

  function syncCardActor() {
    var u=app.session&&app.session.user,actor=u?'member:'+String(u.id()):'guest';
    if(card.actor!==actor){
      card.actor=actor;card.generation++;card.fetched=Object.create(null);card.requests=Object.create(null);closeCard();
    }
    return card.generation;
  }
  function featMemberCard() {
    var CP = R('forum/components/CommentPost');
    if (!C.UserCard||!C.LinkButton||!app.store||typeof app.store.find!=='function') return;
    E(C.UserCard.prototype, 'contentItems', function (items) {
      var user = this.attrs.user;
      if (!user || items.has('kzStats')) return;
      var s = [];
      var cc = num(user.commentCount && user.commentCount());
      if (cc !== null) s.push(['Mesaj', cc]);
      var dc = num(user.discussionCount && user.discussionCount());
      if (dc !== null) s.push(['Konu', dc]);
      if (app.forum.attribute('gamificationExtensionEnabled')) {
        var pts = num(user.attribute('points'));
        if (pts !== null) s.push(['Puan', pts]);
      }
      if (!app.forum.attribute('ianm-follow-users.stats-on-profile')) {
        var fc = num(user.attribute('followerCount'));
        if (fc !== null) s.push(['Takipçi', fc]);
      }
      if (!s.length) return;
      items.add('kzStats', m('ul.kz-stats', s.map(function (x) { return m('li', [m('b', fmt(x[1])), m('span', x[0])]); })), 60);
    });
    E(C.UserCard.prototype, 'contentItems', function (items) {
      if (!this.attrs.kzPopover || !this.attrs.user || items.has('kzProfile')) return;
      items.add('kzProfile', m('div.kz-card-actions', m(C.LinkButton, { href: app.route.user(this.attrs.user), icon: 'fas fa-id-card', className: 'Button Button--primary kz-card-profile', onclick: closeCard }, 'Profili görüntüle')), -100);
    });

    var SEL = '[data-kz-card], .CommentPost .PostUser-name a, .CommentPost .Post-side a[href*="/u/"]';
    function anchorOf(t) {
      var a = t && t.closest ? t.closest(SEL) : null;
      if (!a || a.closest('.kz-member-card, .UserHero, .UserDirectoryPage, .Post-body, .item-bestAnswerPost')) return null;
      if(a.tagName!=='A'||!H.safeURL(a.href))return null;
      return a;
    }
    function slugOf(a) {
      var s = a.getAttribute('data-kz-card');
      if (s) return s;
      var href = a.getAttribute('href') || '';
      var mm = /\/u\/([^/?#]+)/.exec(href);
      if(!mm)return null; try{return decodeURIComponent(mm[1]);}catch(e){return null;}
    }

    /* Dokunus algisi: medya sorgusuna ek olarak gercek isaretci turune bakilir.
       Bazi Android cihazlar/hibrit dizustuler hover:hover bildirir ama parmakla dokunulur. */
    var touchT = 0;
    function onTouchish(e) { if (!e.pointerType || e.pointerType === 'touch' || e.pointerType === 'pen') touchT = Date.now(); }
    document.addEventListener('pointerdown', onTouchish, true);
    document.addEventListener('touchstart', onTouchish, { capture: true, passive: true });
    function touchMode() {
      return (Date.now() - touchT < 1200) || !!(window.matchMedia && matchMedia('(hover: none)').matches);
    }

    document.addEventListener('click', function (e) {
      var a = anchorOf(e.target);
      if (!a) return;
      if (!touchMode()||e.defaultPrevented||e.detail===0) return;
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button) return;
      var slug=slugOf(a);if(!slug)return;
      e.preventDefault();
      e.stopPropagation();
      if ((card.open && card.anchor === a)||card.pendingAnchor===a) { closeCard(); return; }
      openCard(a, slug, true);
    }, true);

    document.addEventListener('mouseover', function (e) {
      if (touchMode()) return; /* dokunustan sonra gelen sahte fare olaylari */
      var a = anchorOf(e.target);
      if (a) {
        clearTimeout(card.leaveT);
        if (card.open && card.anchor === a) return;
        clearTimeout(card.hoverT);
        card.hoverT = setTimeout(function () { openCard(a, slugOf(a)); }, 450);
        return;
      }
      if (card.open && e.target.closest && e.target.closest('.kz-member-card')) clearTimeout(card.leaveT);
    });
    document.addEventListener('mouseout', function (e) {
      /* dokunmatik ekranlar dokunustan sonra sahte mouseout uretir: yok say */
      if (touchMode()) return;
      var from = anchorOf(e.target) || (e.target.closest && e.target.closest('.kz-member-card'));
      if (!from) return;
      clearTimeout(card.hoverT);
      var to = e.relatedTarget;
      if (to && to.closest && (to.closest('.kz-member-card') || anchorOf(to) === card.anchor)) return;
      if (card.open || card.pendingAnchor) card.leaveT = setTimeout(closeCard, 300);
    });
    document.addEventListener('pointerdown', function (e) {
      if (!card.open && !card.pendingAnchor) return;
      if (e.target.closest && (e.target.closest('.kz-member-card') || anchorOf(e.target) === card.anchor || anchorOf(e.target) === card.pendingAnchor)) return;
      if (e.target.closest && e.target.closest('.Modal, .modal')) return;
      closeCard();
    }, true);
    document.addEventListener('keydown', function (e) {
      if ((card.open||card.pendingAnchor) && (e.key === 'Escape' || e.key === 'Esc')) {
        var a = card.anchor||card.pendingAnchor;
        closeCard();
        if (a && a.focus) a.focus();
      }
    });
    window.addEventListener('scroll', function () {
      if ((card.open||card.pendingAnchor) && Math.abs(window.pageYOffset - card.scrollY) > 60) closeCard();
    }, { passive: true });
    window.addEventListener('resize', function () { if (card.open || card.pendingAnchor) closeCard(); });
    window.addEventListener('orientationchange', function () { if (card.open || card.pendingAnchor) closeCard(); });
    window.addEventListener('popstate', function () { if (card.open || card.pendingAnchor) closeCard(); });
    if (window.visualViewport) visualViewport.addEventListener('resize', function () { if (card.open||card.pendingAnchor) closeCard(); });
    document.addEventListener('focusin', function (e) {
      if ((card.open||card.pendingAnchor) && e.target && e.target.matches && e.target.matches('input, textarea, [contenteditable="true"]') && !e.target.closest('.kz-member-card')) closeCard();
    });
    if(CP&&O&&typeof CP.prototype.listenForCard==='function')O(CP.prototype,'listenForCard',function(){});
  }

  function findUserBySlug(slug) {
    if (!slug||!app.store||typeof app.store.all!=='function') return null;
    var all = app.store.all('users')||[];
    for (var i = 0; i < all.length; i++) if (all[i] && ((typeof all[i].slug==='function'&&all[i].slug()===slug)||(typeof all[i].username==='function'&&all[i].username()===slug))) return all[i];
    return null;
  }

  function openCard(anchor, slug, explicit) {
    if(!anchor||!document.contains(anchor)||!H.safeURL(anchor.href))return;
    var segment=H.safeProfileSegment(slug);if(!segment){if(explicit)window.location.assign(anchor.href);return;}
    var generation=syncCardActor();
    card.pendingAnchor = anchor;card.scrollY=window.pageYOffset;
    var token=++card.requestToken, now=String(m.route.get()||'');
    var user = findUserBySlug(slug);
    if (!user) {
      var key='slug:'+slug;
      if(!card.requests[key]){
        if(Object.keys(card.requests).length>=6||(typeof navigator!=='undefined'&&navigator.onLine===false)){closeCard();if(explicit&&H.safeURL(anchor.href))window.location.assign(anchor.href);return;}
        var requests=card.requests;
        requests[key]=Promise.resolve().then(function(){return app.store.find('users',segment,{bySlug:true},{errorHandler:function(){}});}).finally(function(){delete requests[key];});
      }
      card.requests[key].then(function(u){
        if(syncCardActor()!==generation||token!==card.requestToken||card.pendingAnchor!==anchor||!document.contains(anchor)||String(m.route.get()||'')!==now)return;
        if(u&&typeof u.slug==='function'&&findUserBySlug(u.slug()))openCard(anchor,u.slug(),explicit);
        else{closeCard();if(explicit&&H.safeURL(anchor.href))window.location.assign(anchor.href);}
      }).catch(function(){
        if(syncCardActor()!==generation||token!==card.requestToken||String(m.route.get()||'')!==now)return;
        closeCard();
        if(explicit&&document.contains(anchor)&&anchor.href){var destination=H.safeURL(anchor.href);if(destination)window.location.assign(destination.href);}
      });
      return;
    }
    if (!card.host) {
      card.host = document.createElement('div');
      card.host.className = 'kz-card-host';
      document.body.appendChild(card.host);
      m.mount(card.host, {
        view: function () {
          syncCardActor();if (!card.open || !card.user) return null;
          return m('div.kz-member-card', { role: 'dialog', 'aria-label': card.user.displayName() + ' üye kartı' },
            [m('button.Button.Button--icon.Button--flat.kz-card-close', {type:'button', title:'Kapat', 'aria-label':'Üye kartını kapat', onclick:closeCard}, icon('fas fa-times')), m(C.UserCard, { user: card.user, className: 'UserCard--popover kz-card', controlsButtonClassName: 'Button Button--icon Button--flat', kzPopover: true })]);
        },
        onupdate: positionCard,
        oncreate: positionCard,
      });
    }
    card.user = user;
    card.anchor = anchor;
    card.open = true;
    card.scrollY = window.pageYOffset;
    card.route = now;
    card.pendingAnchor=null;
    m.redraw();
    requestAnimationFrame(positionCard);
    var id = H.safeRecordId(user.id());if(id===null)return;
    var userKey='id:'+id;
    H.pruneTimes(card.fetched,Date.now(),300000,127);
    if (!card.fetched[id] && !card.requests[userKey]&&Object.keys(card.requests).length<6&&(typeof navigator==='undefined'||navigator.onLine!==false)) {
      var requestMap=card.requests;
      requestMap[userKey]=Promise.resolve().then(function(){return app.store.find('users',id,{}, {errorHandler:function(){}});}).then(function(){
        if(syncCardActor()!==generation)return;
        card.fetched[id]=Date.now();H.pruneTimes(card.fetched,Date.now(),300000,128);
        if(card.open&&card.user===user){m.redraw();requestAnimationFrame(positionCard);}
      }).catch(function(){}).finally(function(){delete requestMap[userKey];});
    }
  }
  function positionCard() {
    syncCardActor();if (!card.open || !card.host) return;
    var el = card.host.querySelector('.kz-member-card');
    if (!card.anchor || !document.contains(card.anchor) || String(m.route.get()||'')!==card.route){closeCard();return;}
    if(!el)return;
    var vv=window.visualViewport;
    var viewport={left:vv?vv.offsetLeft:0,top:vv?vv.offsetTop:0,width:vv?vv.width:document.documentElement.clientWidth,height:vv?vv.height:window.innerHeight};
    var rect=card.anchor.getBoundingClientRect(),b=H.cardBounds(rect,viewport,0);
    el.style.width=b.width+'px';el.style.maxHeight=b.maxHeight+'px';
    b=H.cardBounds(rect,viewport,el.offsetHeight);
    el.style.left=b.left+'px';el.style.top=b.top+'px';
  }
  function closeCard() {
    clearTimeout(card.hoverT);
    clearTimeout(card.leaveT);
    card.pendingAnchor = null;
    card.requestToken++;
    var wasOpen=card.open;card.open=false;card.anchor=null;card.user=null;
    if(wasOpen)m.redraw();
  }
  KZ.closeCard = closeCard;

  /* ---------- 8) profil ---------- */
  function featProfile() {
    var UP = R('forum/components/UserPage');
    if (!UP) return;
    E(UP.prototype, 'show', function () { closeCard(); });
    if(C.UserCard&&C.Link)E(C.UserCard.prototype,'contentItems',function(items){
      var attrs=this.attrs||{},u=attrs.user;
      if(!u||!/(?:^|\s)UserHero(?:\s|$)/.test(attrs.className||'')||items.has('kzAchievementSummary'))return;
      // FoF Badges 2.x publishes badgeCount and canViewUserBadges. No extra API request.
      if(app.forum.attribute('canViewUserBadges')!==true||app.forum.attribute('showBadgesOnUserCard')===false)return;
      var count=u.attribute('badgeCount');
      if(!Number.isSafeInteger(count)||count<0)return;
      var href=H.route('user.badges',{username:u.slug()});if(!href)return;
      items.add('kzAchievementSummary',m(C.Link,{href:href,className:'kz-achievement-summary'},[
        m('span.kz-achievement-icon',{'aria-hidden':'true'},icon('fas fa-award')),
        m('span.kz-achievement-text',[m('strong','Madalya ve başarımlar'),m('span',fmt(count)+' kazanılmış madalya')]),
        icon('fas fa-chevron-right')
      ]),55);
    });
  }

  KZ.add([featDiscussionList, featHero, featPosts, featMemberCard, featProfile]);
})();

;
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
function nav(u){return m('div.kz-account-links.kz-shell-navlinks',[link('Ana sayfa',H.homeHref(),'fas fa-home',true),link('Kategoriler',route('tags'),'fas fa-th-list',true),link('Yeni mesajlar',route('index',{sort:'latest'}),'far fa-comments',true),link('Yeni konular',route('index',{sort:'newest'}),'far fa-file-alt',true),app.forum.attribute('canViewUserDirectory')?link('Üyeler',route('fof_user_directory'),'fas fa-users',true):null,app.forum.attribute('canUseChat')?link('Sohbet',route('chat.index'),'fas fa-comment-dots',true):null,u?link('Takip ettiklerim',route('following'),'fas fa-star',true):null,...H.messageLinks(u).map(function(x){return link(x.label,x.href,x.icon,true);}),link('Moderasyon kuyruğu',H.moderationLink(u),'fas fa-flag',true),H.toggleMotion?m('button.kz-shell-link',{type:'button','aria-pressed':String(H.motionPaused()),onclick:H.toggleMotion},[H.icon('fas fa-pause'),m('span','Animasyonları duraklat')]):null,!u&&Login?m('button.kz-shell-link',{type:'button',onclick:function(){modal(Login);}},'Giriş yap'):null,!u&&Signup?m('button.kz-shell-link',{type:'button',onclick:function(){modal(Signup);}},'Kayıt ol'):null]);}
function closeOutside(e){if(panel&&!host.contains(e.target))set('');}
function key(e){if(panel&&e.key==='Escape'){e.preventDefault();set('',true);}}
document.addEventListener('pointerdown',closeOutside,true);document.addEventListener('keydown',key);
m.mount(host,{view:function(){
var u=app.session.user,now=m.route.get();
if(now!==lastRoute){panel='';lastRoute=now;}
var n=u&&typeof u.newNotificationCount==='function'?u.newNotificationCount():0;
var messageItems=H.messageLinks(u),msgRoute=messageItems.length?messageItems[0].href:null;
return m('div.kz-shell',[m('nav.kz-shell-bar',{'aria-label':'KUZGUN hızlı erişim'},[
btn('nav','Menü','fas fa-bars'),m(C.Link,{href:H.homeHref()||'/',className:'kz-shell-brand'},[m('img',{src:'https://cdn.jsdelivr.net/gh/fatihtural06tr-max/kuzgun-theme@d827fd1b59e6a508db714a530bb9ce02d5370eff/assets/optimized/logos/banner.webp',alt:'KUZGUN',width:134,height:44,decoding:'async',referrerpolicy:'no-referrer'}),m('span.kz-shell-brandtext','KUZGUN')]),
m('div.kz-shell-actions',[
u?btn('account','Hesabınız','fas fa-user',m(C.Avatar,{user:u})):Login?m('button.kz-shell-btn.kz-shell-login',{type:'button',onclick:function(){modal(Login);}},'Giriş'):null,
msgRoute?m(C.Link,{href:msgRoute,className:'kz-shell-btn',title:messageItems[0].label,'aria-label':messageItems[0].label},H.icon(messageItems[0].icon)):null,
H.moderationLink(u)?m(C.Link,{href:H.moderationLink(u),className:'kz-shell-btn kz-moderation-link',title:'Moderasyon kuyruğu','aria-label':'Moderasyon kuyruğu'},H.icon('fas fa-flag')):null,
u&&((NL&&app.notifications)||route('notifications'))?btn('alerts','Bildirimler','far fa-bell',[H.icon('far fa-bell'),n>0?m('span.kz-shell-count',n>99?'99+':n):null]):null,
route('index',{sort:'latest'})?m(C.Link,{href:route('index',{sort:'latest'}),className:'kz-shell-btn','aria-label':'Yeni mesajlar',title:'Yeni mesajlar'},H.icon('fas fa-bolt')):null,
Search&&app.search&&app.search.state?btn('search','Ara','fas fa-search'):null
])]),
panel?m('section.kz-shell-panel',{id:'kz-shell-panel',role:'region','aria-label':{nav:'Menü',account:'Hesabınız',alerts:'Bildirimler',search:'Arama'}[panel]},[
m('header.kz-shell-panelhead',[m('strong',{},{nav:'Menü',account:'Hesabınız',alerts:'Bildirimler',search:'Arama'}[panel]),m('button.kz-shell-btn',{type:'button','aria-label':'Kapat',onclick:function(){set('',true);}},H.icon('fas fa-times'))]),
panel==='nav'?nav(u):panel==='account'&&u?account(u):panel==='alerts'&&u?[NL&&app.notifications?m(NL,{state:app.notifications}):null,link('Tüm bildirimleri gör',route('notifications'),'far fa-bell',true),link('Bildirim tercihleri',route('settings'),'fas fa-cog',true)]:panel==='search'&&Search&&app.search&&app.search.state?m('div.kz-shell-search',m(Search,{state:app.search.state})):null]):null
]);}});
document.documentElement.classList.add('kz-shell-ready');
}]);
})();

;
/* KUZGUN 6 editor: source-mode BBCode, real rich commands only when available. */
(function(){
'use strict';
var KZ=window.KUZGUN_V5;if(!KZ||!KZ.add||KZ.mod_editor6)return;KZ.mod_editor6=true;
KZ.add([function editor(){
var H=KZ.h,C=H.C,TE=H.R('common/components/TextEditor'),Basic=H.R('common/utils/BasicEditorDriver');
if(!TE||!C.Dropdown||typeof Basic!=='function')return;
// Core renders toolbar before onbuild assigns the driver; refresh once per mounted editor.
if(typeof TE.prototype.onbuild==='function')H.E(TE.prototype,'onbuild',function(){if(!this.kzV7DriverRedraw){this.kzV7DriverRedraw=true;m.redraw();}});
var palette=[['Beyaz','#E6EDF4'],['Mavi','#64C7EF'],['Kırmızı','#FF7777'],['Yeşil','#73D6A0'],['Sarı','#F2D47A'],['Mor','#C8A8FF']];
function driver(te){return te.attrs&&te.attrs.composer&&te.attrs.composer.editor;}
function runSource(te,open,close){
 var ed=driver(te);if(!(ed instanceof Basic)||te.attrs.disabled||te.disabled)return;
 H.wrapSource(ed,open,close);
}
function runRichEditor(tt,name,arg){if(!tt||!tt.commands||typeof tt.commands[name]!=='function'||typeof tt.chain!=='function')return;
var chain=tt.chain().focus();if(typeof chain[name]==='function')chain[name](...(arg===undefined?[]:[arg])).run();
}
function runRich(te,name,arg){var ed=driver(te);runRichEditor(te.tiptapEditor||(ed&&ed.editor),name,arg);}
/* Rich Text publicly documents this extension point. The module may be lazy loaded. */
var attachedRichMenu=null;
function attachRichMenu(){
 var ns=window.fof&&window.fof.richText;
 var Menu=ns&&ns.components&&ns.components.TiptapMenu;
 if(!Menu||!Menu.prototype||typeof Menu.prototype.items!=='function')return false;
 if(attachedRichMenu===Menu)return true;
 H.E(Menu.prototype,'items',function(items){
  var tt=this.attrs&&this.attrs.editor;
  if(!tt||!tt.commands||items.has('kzRichTools'))return;
  var entries=[];
  function tool(label,ic,cmd,arg){
   if(typeof tt.commands[cmd]!=='function')return;
   entries.push(m(C.Button,{className:'Button Button--link kz-format-action',icon:ic,type:'button',onclick:function(e){e.preventDefault();H.safe('rich editor',function(){runRichEditor(tt,cmd,arg);});}},label));
  }
  tool('Geri al','fas fa-undo','undo');
  tool('Yinele','fas fa-redo','redo');
  tool('Altı çizili','fas fa-underline','toggleUnderline');
  palette.forEach(function(x){tool('Renk: '+x[0],'fas fa-palette','setColor',x[1]);});
  [['Sola','left'],['Ortala','center'],['Sağa','right']].forEach(function(x){tool(x[0],'fas fa-align-'+x[1],'setTextAlign',x[1]);});
  [12,16,20,24].forEach(function(n){tool('Boyut: '+n,'fas fa-text-height','setFontSize',n+'px');});
  ['Arial','Georgia','Verdana'].forEach(function(n){tool(n,'fas fa-font','setFontFamily',n);});
  entries.push(m('span.kz-format-note','Eksik biçimler için kaynak metin modunu kullan.'));
  items.add('kzRichTools',m(C.Dropdown,{className:'kz-format-dropdown',buttonClassName:'Button Button--icon Button--link',menuClassName:'kz-format-menu',icon:'fas fa-palette',accessibleToggleLabel:'Gelişmiş biçimlendirme'},entries),-20);
 });
 attachedRichMenu=Menu;return true;
}
attachRichMenu();
H.E(TE.prototype,'toolbarItems',function(items){
var te=this,ed=driver(te);if(!ed||te.attrs.disabled||te.disabled||items.has('kzEditor6'))return;
var source=ed instanceof Basic,list=[];
if(!source&&attachRichMenu())return;
function b(label,ic,fn){return m(C.Button,{className:'Button Button--link kz-format-action',type:'button',icon:ic,onclick:function(e){e.preventDefault();H.safe('editor6',fn);}},label);}
if(source){
list.push(m('span.kz-format-note','BBCode • kaynak metin'));
[['Altı çizili','fas fa-underline','[u]','[/u]'],['Ortala','fas fa-align-center','[center]','[/center]']].forEach(function(x){list.push(b(x[0],x[1],function(){runSource(te,x[2],x[3]);}));});
palette.forEach(function(x){list.push(b('Renk: '+x[0],'fas fa-palette',function(){runSource(te,'[color='+x[1]+']','[/color]');}));});
[12,16,20,24].forEach(function(n){list.push(b('Boyut: '+n,'fas fa-text-height',function(){runSource(te,'[size='+n+']','[/size]');}));});

}else{
var tt=te.tiptapEditor||(ed&&ed.editor);
if(!tt||!tt.commands)return;
[['Geri al','fas fa-undo','undo'],['Yinele','fas fa-redo','redo'],['Altı çizili','fas fa-underline','toggleUnderline']].forEach(function(x){if(typeof tt.commands[x[2]]==='function')list.push(b(x[0],x[1],function(){runRich(te,x[2]);}));});
}
if(!source){
var t=te.tiptapEditor||(ed&&ed.editor);
if(t&&t.commands){
if(typeof t.commands.setColor==='function')palette.forEach(function(x){list.push(b('Renk: '+x[0],'fas fa-palette',function(){runRich(te,'setColor',x[1]);}));});
if(typeof t.commands.setTextAlign==='function')[['Sola','left'],['Ortala','center'],['Sağa','right']].forEach(function(x){list.push(b(x[0],'fas fa-align-'+x[1],function(){runRich(te,'setTextAlign',x[1]);}));});
if(typeof t.commands.setFontSize==='function')[12,16,20,24].forEach(function(n){list.push(b('Boyut: '+n,'fas fa-text-height',function(){runRich(te,'setFontSize',n+'px');}));});
if(typeof t.commands.setFontFamily==='function')['Arial','Georgia','Verdana'].forEach(function(n){list.push(b(n,'fas fa-font',function(){runRich(te,'setFontFamily',n);}));});
}
}
if(!list.length)return;
items.add('kzEditor6',m(C.Dropdown,{className:'kz-format-dropdown',buttonClassName:'Button Button--icon Button--link',menuClassName:'kz-format-menu',icon:'fas fa-palette',accessibleToggleLabel:'Gelişmiş biçimlendirme'},list),-20);
});
}]);
})();

;
/* KUZGUN optional graphics; presentation only. Enable only after assets exist. */
(function(){
'use strict';
var KZ=window.KUZGUN_V5;
if(!KZ||!KZ.add||KZ.mod_rank_graphics)return;
KZ.mod_rank_graphics=true;
var src=document.currentScript&&document.currentScript.src;
if(!src)return;
var root=new URL('https://cdn.jsdelivr.net/gh/fatihtural06tr-max/kuzgun-theme@55c030005a1d5ef385f17dfb1675202e44793403/assets/');
// Both immutable asset revisions have been verified in Git; no runtime manifest request.
var ready=true;
var names=[["Çaylak","ranks/member/caylak.webp"],["Nefer","ranks/member/nefer.webp"],["Akıncı","ranks/member/akinci.webp"],["Yavuz","ranks/member/yavuz.png"],["Kıdemli Kuzgun","ranks/member/kidemli-kuzgun.webp"],["Serdar","ranks/member/serdar.webp"],["Başbuğ","ranks/member/basbug.webp"],["Moderatör","ranks/admin/moderator.png"],["Kıdemli Moderatör","ranks/admin/kidemli-moderator.png"],["Süper Moderatör","ranks/admin/super-moderator.png"],["Baş Yönetici","ranks/admin/bas-yonetici.png"],["Kurucu","ranks/admin/kurucu.png"],["PARS RED TEAM","units/pars-red-team.gif"],["BLUE TEAM","units/blue-team.gif"],["İSTİHBARAT TİMİ","units/istihbarat.gif"],["SİBER MÜDAHALE TİMİ","units/siber-mudahale.gif"],["YAZILIM VE AR-GE BİRİMİ","units/yazilim-arge.gif"],["GRAFİK TASARIM BİRİMİ","units/grafik-tasarim.gif"],["BASIN VE MEDYA BİRİMİ","units/basin-medya.gif"],["KUZGUN AKADEMİ","units/akademi.gif"]];
var optimizedRoot=new URL('https://cdn.jsdelivr.net/gh/fatihtural06tr-max/kuzgun-theme@d827fd1b59e6a508db714a530bb9ce02d5370eff/assets/optimized/');
var optimizedSizes={"ranks/member/caylak.webp":[512,173],"ranks/member/nefer.webp":[512,173],"ranks/member/akinci.webp":[512,173],"ranks/member/yavuz.png":[512,171],"ranks/member/kidemli-kuzgun.webp":[512,188],"ranks/member/serdar.webp":[512,171],"ranks/member/basbug.webp":[512,171],"ranks/admin/moderator.png":[512,171],"ranks/admin/kidemli-moderator.png":[512,171],"ranks/admin/super-moderator.png":[512,171],"ranks/admin/bas-yonetici.png":[512,171],"ranks/admin/kurucu.png":[512,171],"units/pars-red-team.gif":[512,171],"units/blue-team.gif":[512,171],"units/istihbarat.gif":[512,171],"units/siber-mudahale.gif":[512,171],"units/yazilim-arge.gif":[512,171],"units/grafik-tasarim.gif":[512,171],"units/basin-medya.gif":[512,171],"units/akademi.gif":[512,171]};
var map=Object.create(null);
function norm(s){return String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('tr-TR').replace(/ı/g,'i').trim().replace(/[\s_\-]+/g,' ');}
names.forEach(function(x){map[norm(x[0])]=x[1];});
[['YAZILIM VE AR-GE','YAZILIM VE AR-GE BİRİMİ'],['GRAFİK TASARIM','GRAFİK TASARIM BİRİMİ'],['BASIN VE MEDYA','BASIN VE MEDYA BİRİMİ'],['Yönetici','Baş Yönetici'],['Admin','Baş Yönetici'],['Administrator','Baş Yönetici'],['Super Moderator','Süper Moderatör'],['Senior Moderator','Kıdemli Moderatör'],['Founder','Kurucu']].forEach(function(x){map[norm(x[0])]=map[norm(x[1])];});
KZ.add([function featRankGraphics(){

var H=KZ.h,E=H.E,R=H.R;
if(!E||!R)return;
function render(user,profile){
if(!ready||!user)return null;
var seen=new Set(),out=[];
function add(name){var path=map[norm(name)];if(!path||seen.has(path))return;seen.add(path);
var animated=/\.gif$/i.test(path),original=new URL(path,root).href,poster=new URL(path.replace(/\.[^.]+$/,'.webp'),optimizedRoot).href;
var size=optimizedSizes[path]||[];
function attrs(src){return {'data-kz-path':path,src:src,alt:name,title:name,width:size[0],height:size[1],loading:'lazy',decoding:'async',referrerpolicy:'no-referrer'};}
function hide(e){e.currentTarget.hidden=true;}
if(animated){
 out.push(m('span.kz-rank-animation',{key:path},[
  m('picture.kz-rank-motion',[m('source',{media:'(prefers-reduced-motion: reduce)',srcset:poster}),m('img.kz-rank-image',Object.assign(attrs(original),{onerror:hide}))]),
  m('img.kz-rank-poster',Object.assign(attrs(poster),{onerror:hide})),m('span.kz-rank-static',name)
 ]));
}else{
 out.push(m('img.kz-rank-image',Object.assign(attrs(poster),{key:path,onerror:function(e){var el=e.currentTarget;if(el.getAttribute('src')!==original)el.src=original;else el.hidden=true;}})));
}
}
var candidates=[];
function addCandidate(name,rankOnly){var path=map[norm(name)];if(!path||(rankOnly&&path.indexOf('ranks/member/')!==0))return;candidates.push({name:name,path:path});}
// Administrative and unit graphics reflect assigned groups only; automatic levels cannot imitate them.
(H.userGroups(user)||[]).forEach(function(g){if(g&&typeof g.nameSingular==='function'){addCandidate(g.nameSingular(),false);if(typeof g.id==='function'&&String(g.id())==='1')addCandidate('Baş Yönetici',false);}});
(H.userRanks(user)||[]).forEach(function(r){if(r&&typeof r.name==='function')addCandidate(r.name(),true);});
var priority=names.map(function(x){return x[1];});
var member=null;
['ranks/admin/','ranks/member/'].forEach(function(prefix){
var best=candidates.filter(function(x){return x.path.indexOf(prefix)===0;}).sort(function(a,b){return priority.indexOf(b.path)-priority.indexOf(a.path);})[0];
if(best){add(best.name);if(prefix==='ranks/member/')member=best;}
});
candidates.filter(function(x){return x.path.indexOf('units/')===0;}).forEach(function(x){add(x.name);});
if(!out.length)return null;
var graphics=m('div.kz-rank-images',out);
if(!profile)return graphics;
var levels=names.filter(function(x){return x[1].indexOf('ranks/member/')===0;});
var stage=member?levels.findIndex(function(x){return x[1]===member.path;}):-1;
return m('section.kz-profile-insignia',[m('h3','Rütbeler ve birimler'),graphics,stage>=0?m('div.kz-rank-stage',[m('div.kz-rank-stage-head',[m('strong',levels[stage][0]),m('span','Üyelik rütbesi '+(stage+1)+' / '+levels.length)]),m('div.kz-rank-stage-steps',{'aria-label':'Mevcut üyelik rütbesi: '+levels[stage][0]},levels.map(function(x,i){return m('span',{key:x[1],className:i===stage?'current':'',title:x[0],'aria-hidden':'true'});})),m('small','Mevcut rütbe sırası; deneyim puanı veya terfi garantisi değildir.')]):null]);
}
var CP=R('forum/components/CommentPost'), UC=H.C.UserCard;
if(CP){
E(CP.prototype,'headerItems',function(items){if(!H.isPhone())return;var p=this.attrs.post, v=render(p&&p.user());if(v)items.add('kzRankGraphics',v,85);});
E(CP.prototype,'sideItems',function(items){if(H.isPhone())return;var p=this.attrs.post,v=render(p&&p.user());if(v)items.add('kzRankGraphics',v,40);});
}
if(UC)E(UC.prototype,'contentItems',function(items){var v=render(this.attrs.user,/(?:^|\s)UserHero(?:\s|$)/.test(this.attrs.className||''));if(v)items.add('kzRankGraphics',v,95);});
}]);
})();



;
/* KUZGUN RC2: native mobile navigation, index compose action and discussion controls. */
(function(){
'use strict';
var KZ=window.KUZGUN_V5;
if(!KZ||!KZ.add||KZ.mod_rc2)return;
KZ.mod_rc2=true;
KZ.add([function rc2(){
var H=KZ.h,C=H.C,R=H.R,E=H.E;
if(!C.Link||!C.Button||!E||!window.m)return;
var Index=R('forum/components/IndexPage'),Sidebar=R('forum/components/IndexSidebar'),DP=R('forum/components/DiscussionPage'),Hero=R('forum/components/DiscussionHero');
var sidebar=null;
if(Sidebar&&Sidebar.prototype&&typeof Sidebar.prototype.items==='function'&&typeof Sidebar.prototype.newDiscussionAction==='function'){
 E(Sidebar.prototype,'items',function(){sidebar=this;});
}
function canStart(){return !app.session.user||!!app.forum.attribute('canStartDiscussion');}
function start(){
 if(!canStart())return;
 if(sidebar&&typeof sidebar.newDiscussionAction==='function'){
  var p=sidebar.newDiscussionAction();if(p&&p.catch)p.catch(function(){});
  return;
 }
 var nativeButton=document.querySelector('.IndexPage-newDiscussion:not(.kz-rc2-compose)');
 if(nativeButton&&!nativeButton.disabled)nativeButton.click();
}
if(Index&&Sidebar&&typeof Sidebar.prototype.newDiscussionAction==='function'&&typeof Index.prototype.contentItems==='function'){
 E(Index.prototype,'contentItems',function(items){
  if(!items||items.has('kzNewTopic')||!canStart())return;
  items.add('kzNewTopic',m('div.kz-rc2-new-topic',m(C.Button,{className:'Button Button--primary kz-rc2-compose',icon:'fas fa-edit',onclick:start},'Yeni konu aç')),95);
 });
}
function reply(d){
 if(!d||!C.DiscussionControls||typeof C.DiscussionControls.replyAction!=='function')return;
 var result=C.DiscussionControls.replyAction.call(d,true,false);if(result&&result.catch)result.catch(function(){});
}
if(Hero&&typeof Hero.prototype.items==='function'){
 E(Hero.prototype,'items',function(items){
  var d=this.attrs.discussion;
  if(!d||!C.DiscussionControls||typeof C.DiscussionControls.replyAction!=='function'||items.has('kzThreadActions'))return;
  if(app.session.user&&(!d.canReply||!d.canReply()))return;
  items.add('kzThreadActions',m('div.kz-rc2-thread-actions',m(C.Button,{className:'Button Button--primary',icon:'fas fa-reply',onclick:function(){reply(d);}},'Yanıt yaz')),-30);
 });
}
if(document.getElementById('kz-rc2-bottom'))return;
var root=document.createElement('nav');
root.id='kz-rc2-bottom';root.setAttribute('aria-label','KUZGUN mobil menü');
document.body.appendChild(root);
var searchOpen=false,query='',lastRoute='',searchTrigger=null;
function href(n,p){return H.route(n,p);}
function nav(label,url,ic,active){
 return url?m(C.Link,{href:url,className:'kz-rc2-navitem'+(active?' active':''),title:label,'aria-current':active?'page':undefined,onclick:function(){searchOpen=false;}},[H.icon(ic),m('span',label)]):null;
}
function btn(label,ic,fn,active){return m('button.kz-rc2-navitem',{type:'button',title:label,onclick:fn,className:active?'active':'','aria-expanded':label==='Ara'?String(!!active):undefined,'aria-controls':label==='Ara'&&active?'kz-rc2-search-panel':undefined},[H.icon(ic),m('span',label)]);}
function submit(e){
 e.preventDefault();var q=query.trim();if(!q)return;
 if(q.length>200)q=q.slice(0,200);
 var url=href('index',{q:q});if(url&&H.safeURL(url)){searchOpen=false;var refresh=R('common/utils/setRouteWithForcedRefresh');if(typeof refresh==='function')refresh(url);else m.route.set(url,null,{state:{key:Date.now()}});}
}
function showLogin(){
 var L=R('forum/components/LogInModal');
 if(L&&app.modal)app.modal.show(L);
 else {var b=document.querySelector('.Header-secondary .item-logIn button, .Header-secondary .item-logIn .Button');if(b)b.click();}
}
function closeSearch(restore){searchOpen=false;schedule();if(restore&&searchTrigger&&searchTrigger.isConnected)searchTrigger.focus();searchTrigger=null;}
function showSearch(e){if(searchOpen){closeSearch(true);return;}searchTrigger=e&&e.currentTarget;searchOpen=true;var q=m.route.param('q');query=typeof q==='string'?q.slice(0,200):'';schedule();}
document.addEventListener('pointerdown',function(e){if(searchOpen&&!root.contains(e.target)){closeSearch(false);m.redraw();}},true);
document.addEventListener('keydown',function(e){if(searchOpen&&e.key==='Escape'){e.preventDefault();closeSearch(true);m.redraw();}},true);
m.mount(root,{view:function(){
 var current=String(m.route.get()||''),u=app.session.user;
 if(current!==lastRoute){closeSearch(false);lastRoute=current;}
 var home=H.homeHref(),latest=href('index',{sort:'latest'}),tags=href('tags'),alerts=href('notifications');
 var messageItems=H.messageLinks(u),messages=messageItems.length?messageItems[0].href:null;
 var homeActive=!searchOpen&&(current===home||current==='/');
 var active=searchOpen?'search':homeActive?'home':latest&&current===latest?'latest':u&&alerts&&current===alerts?'alerts':(!u||!alerts)&&tags&&current===tags?'tags':messages&&(current===messages||current.indexOf(messages+'/')===0)?'messages':u&&!messages&&(current===app.route.user(u)||current.indexOf(app.route.user(u)+'/')===0)?'profile':'';
 return [
 nav('Ana Sayfa',home,'fas fa-home',active==='home'),
 nav('Yeni Mesajlar',latest,'fas fa-bolt',active==='latest'),
 btn('Ara','fas fa-search',showSearch,active==='search'),
 u&&alerts?nav('Bildirimler',alerts,'far fa-bell',active==='alerts'):nav('Kategoriler',tags,'fas fa-th-list',active==='tags'),
 messages?nav(messageItems[0].label,messages,messageItems[0].icon,active==='messages'):u?nav('Profil',app.route.user(u),'far fa-user',active==='profile'):btn('Giriş','fas fa-sign-in-alt',showLogin,false),
 searchOpen?m('form.kz-rc2-searchbox',{id:'kz-rc2-search-panel',onsubmit:submit},[
 m('label.kz-rc2-searchlabel',{for:'kz-rc2-search'},'Forumda ara'),
 m('div',[m('input.FormControl',{id:'kz-rc2-search',type:'search',placeholder:'Konu veya mesaj ara',maxlength:200,value:query,oninput:function(e){query=e.target.value;},oncreate:function(v){v.dom.focus();}}),m('button.Button.Button--primary',{type:'submit'},'Ara')]),
 m('button.Button.Button--link',{type:'button',onclick:function(){closeSearch(true);}},'Kapat')
 ]):null
 ];
}});
document.body.classList.add('kz-rc2-nav-ready');
var scheduled=false;
function visibleOverlay(el){
 if(!el)return false;
 var r=el.getBoundingClientRect(),s=getComputedStyle(el);
 return s.display!=='none'&&s.visibility!=='hidden'&&r.height>36&&r.width>0&&r.top<window.innerHeight&&r.bottom>0;
}
function sync(){
 scheduled=false;
 var body=document.body;
 var vv=window.visualViewport;
 var inset=vv&&Math.abs((vv.scale||1)-1)<0.05?Math.max(0,window.innerHeight-vv.height-vv.offsetTop):0;
 var focused=document.activeElement,editing=focused&&focused.matches&&focused.matches('input:not([type=checkbox]):not([type=radio]),textarea,[contenteditable=true]');
 var keyboard=inset>150&&editing;
 var viewport=Math.round(vv?vv.height:window.innerHeight)+'px';
 if(root.style.getPropertyValue('--kz-rc2-keyboard-inset')!==Math.round(inset)+'px')root.style.setProperty('--kz-rc2-keyboard-inset',Math.round(inset)+'px');
 if(document.documentElement.style.getPropertyValue('--kz-rc2-viewport')!==viewport)document.documentElement.style.setProperty('--kz-rc2-viewport',viewport);
 var isSearch=!!root.querySelector('.kz-rc2-searchbox');
 var overlay=visibleOverlay(document.querySelector('.Composer.visible'))||visibleOverlay(document.querySelector('.Modal:not(.hidden)'))||/drawerOpen|drawer-open|drawer--open/i.test(body.className)||(keyboard&&!isSearch);
 body.classList.toggle('kz-rc2-overlay',!!overlay);
}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(sync);}}
var ob=new MutationObserver(function(records){
 for(var i=0;i<records.length;i++){var x=records[i],t=x.target;
  if(root.contains(t))continue;
  if(t===document.body||H.mutationTouches(x,'.Composer,.Modal,.App-drawer')){schedule();break;}
 }
});
ob.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style']});
window.addEventListener('resize',schedule,{passive:true});window.addEventListener('orientationchange',schedule,{passive:true});
document.addEventListener('focusin',schedule,true);document.addEventListener('focusout',schedule,true);
if(window.visualViewport){window.visualViewport.addEventListener('resize',schedule,{passive:true});window.visualViewport.addEventListener('scroll',schedule,{passive:true});}
schedule();
}]);
})();


;
/* KUZGUN V7 OBSIDIAN — route-aware footer, editor, translation and native integrations. */
(function(){
'use strict';
var KZ=window.KUZGUN_V5;if(!KZ||!KZ.add||KZ.mod_obsidian)return;KZ.mod_obsidian=true;
KZ.add([function obsidian(){
var H=KZ.h,C=H.C,R=H.R,E=H.E;
if(!E||!window.m)return;
var root=document.documentElement;
function routeKey(s){return String(s||'').split('#')[0].replace(/\/$/,'')||'/';}
function isHome(){var current=String(m.route.get()||'');return routeKey(current)===routeKey(H.homeHref()||'/');}
function syncHome(){document.body.classList.toggle('kz-v7-home',isHome());}
var motionPaused=false;
H.motionPaused=function(){return motionPaused;};
H.toggleMotion=function(){motionPaused=!motionPaused;root.classList.toggle('kz-motion-paused',motionPaused);syncMotion();m.redraw();};
function syncMotion(){
 var host=document.querySelector('.kg-v4');if(!host)return;
 var button=host.querySelector('.kz-motion-toggle');
 if(!button){button=document.createElement('button');button.type='button';button.className='kz-motion-toggle';button.addEventListener('click',H.toggleMotion);host.appendChild(button);}
 var label='Animasyonları duraklat';
 if(button.textContent!==label)button.textContent=label;
 if(button.getAttribute('aria-pressed')!==String(motionPaused))button.setAttribute('aria-pressed',String(motionPaused));
}
function motionVisibility(){root.classList.toggle('kz-tab-hidden',document.visibilityState==='hidden');}
document.addEventListener('visibilitychange',motionVisibility);motionVisibility();
var Cat=R('ext:fof/categories/forum/components/CategoriesPage'),Sidebar=R('forum/components/IndexSidebar');
if(C.Button){
 E(Cat&&Cat.prototype&&typeof Cat.prototype.contentItems==='function'?Cat.prototype:'ext:fof/categories/forum/components/CategoriesPage','contentItems',function(items){
  if(items.has('kzV7HomeCompose')|| (app.session.user&&!app.forum.attribute('canStartDiscussion')))return;
  items.add('kzV7HomeCompose',m('div.kz-v7-home-compose',m(C.Button,{className:'Button Button--primary',icon:'fas fa-edit',onclick:function(){
   var b=document.querySelector('.CategoriesPage .IndexPage-newDiscussion,.App-primaryControl .IndexPage-newDiscussion,.IndexPage-newDiscussion');
   if(b&&!b.disabled){b.click();return;}
   if(Sidebar&&Sidebar.prototype&&typeof Sidebar.prototype.newDiscussionAction==='function'){
    var p=Sidebar.prototype.newDiscussionAction.call({});if(p&&p.catch)p.catch(function(){});
   }
  }},'Yeni konu aç')),210);
 });
}
// The Turkish locale is patched through Flarum's translation API, not by replacing user messages.
var tr=app.translator;
if(tr&&typeof tr.getLocale==='function'&&/^tr(?:[-_]|$)/i.test(tr.getLocale())&&typeof tr.addTranslations==='function'){
 var values={
 'ramon-chat.forum.sidebar.my_threads':'Konuşma başlıklarım',
 'ramon-chat.forum.sidebar.bookmarks':'Kaydedilenler',
 'ramon-chat.forum.sidebar.search':'Ara',
 'ramon-chat.forum.sidebar.flags':'Bildirilen mesajlar',
 'ramon-chat.forum.sidebar.channels':'Kanallar',
 'ramon-chat.forum.sidebar.direct_messages':'Özel mesajlar',
 'ramon-chat.forum.sidebar.browse_channels':'Kanallara göz at',
 'ramon-chat.forum.sidebar.new_channel':'Yeni kanal',
 'ramon-chat.forum.sidebar.new_direct':'Yeni konuşma başlat',
 'ramon-chat.forum.sidebar.no_direct':'Henüz özel mesajınız yok.',
 'ramon-chat.forum.sidebar.no_channels':'Henüz bir kanala katılmadınız.',
 'ramon-chat.forum.sidebar.back_to_channels':'Kanallara dön',
 'ramon-chat.forum.channel.no_messages':'Henüz mesaj yok. İlk mesajı sen yaz.',
 'ramon-chat.forum.channel.search_in_channel':'Kanalda ara',
 'ramon-chat.forum.channel.pinned_messages':'Sabit mesajlar',
 'ramon-chat.forum.channel.edit':'Kanalı düzenle',
 'ramon-chat.forum.channel.leave':'Kanaldan ayrıl',
 'ramon-chat.forum.channel.join':'Kanala katıl',
 'ramon-chat.forum.channel.view_info':'Kanal bilgileri',
 'ramon-chat.forum.channel.scroll_to_latest':'Son mesaja git',
 'ramon-chat.forum.composer.placeholder':'{channel} kanalına mesaj yaz',
 'ramon-chat.forum.composer.placeholder_thread':'Yanıt yaz',
 'ramon-chat.forum.composer.send':'Gönder',
 'ramon-chat.forum.composer.send_enter':'Gönder (Enter)',
 'ramon-chat.forum.composer.send_ctrl_enter':'Gönder (Ctrl+Enter)',
 'ramon-chat.forum.composer.attach':'Dosya ekle',
 'ramon-chat.forum.composer.emoji':'Emoji ekle',
 'ramon-chat.forum.composer.send_failed':'Mesaj gönderilemedi.',
 'ramon-chat.api.message_empty':'Boş mesaj gönderemezsiniz.',
 'ramon-chat.api.message_too_short':'Mesaj en az {min} karakter olmalıdır.',
 'ramon-chat.api.rate_limited':'Çok hızlı mesaj gönderiyorsunuz. Biraz bekleyin.',
 'ramon-chat.forum.message.reply':'Yanıtla',
 'ramon-chat.forum.message.like':'Beğen',
 'ramon-chat.forum.message.unlike':'Beğeniyi kaldır',
 'ramon-chat.forum.message.edit':'Düzenle',
 'ramon-chat.forum.message.delete':'Sil',
 'ramon-chat.forum.message.flag':'Bildir',
 'ramon-chat.forum.message.bookmark':'Kaydet',
 'ramon-chat.forum.message.copy_link':'Bağlantıyı kopyala',
 'ramon-chat.forum.error.retry':'Tekrar dene'
 };
 tr.addTranslations(values);
}
// Avoid repeated identical short-message chat errors. Keep native error semantics, dismissal and IDs.
var A=app.alerts, lastChatAlert=null;
function flatten(v,depth){
 if(depth>5||v==null)return '';
 if(typeof v==='string'||typeof v==='number')return String(v);
 if(Array.isArray(v))return v.map(function(x){return flatten(x,depth+1);}).join(' ');
 return v&&typeof v==='object'?flatten(v.children,depth+1):'';
}
if(A&&typeof A.show==='function'&&typeof A.getActiveAlerts==='function'){
 var show=A.show;
 A.show=function(){
  var args=Array.prototype.slice.call(arguments),i=args.length-1;
  var msg=flatten(args[i],0).trim().replace(/\s+/g,' ');
  var match=/^Messages must be at least (\d+) characters long\.$/i.exec(msg);
  var trMatch=/^Mesaj en az (\d+) karakter olmalıdır\.$/i.exec(msg);
  if(match||trMatch){
   var count=(match||trMatch)[1],key='chat-min-'+count;
   if(match&&tr&&typeof tr.getLocale==='function'&&/^tr(?:[-_]|$)/i.test(tr.getLocale()))args[i]='Mesaj en az '+count+' karakter olmalıdır.';
   if(lastChatAlert&&lastChatAlert.key===key&&A.getActiveAlerts()[lastChatAlert.id])return lastChatAlert.id;
   var id=show.apply(this,args);lastChatAlert={key:key,id:id};return id;
  }
  return show.apply(this,args);
 };
}
// Prefer server-side MagicBB features; do not emit unprotected tags when extension flags are absent.
// The source editor's native driver handles selection; rich mode uses MagicBB's native Tiptap tools.
var TE=R('common/components/TextEditor'),Basic=R('common/utils/BasicEditorDriver');
function wrap(te,tag){
 var ed=te.attrs&&te.attrs.composer&&te.attrs.composer.editor;
 if(!Basic||!(ed instanceof Basic)||te.attrs.disabled||te.disabled||['reply','like'].indexOf(tag)<0)return;
 H.wrapSource(ed,'['+tag+']','[/'+tag+']');
}
if(TE&&Basic&&C.Button&&typeof TE.prototype.toolbarItems==='function'){
 E(TE.prototype,'toolbarItems',function(items){
  var te=this,ed=te.attrs&&te.attrs.composer&&te.attrs.composer.editor;
  if(!(ed instanceof Basic)||te.attrs.disabled||te.disabled)return;
  [['bb_hide_reply','reply','Yanıtla aç','fas fa-lock'],['bb_hide_like','like','Teşekkürle aç','fas fa-heart']].forEach(function(x){
   if(app.forum.attribute(x[0])!==true||items.has('kzV7Hide'+x[1]))return;
   items.add('kzV7Hide'+x[1],m(C.Button,{className:'Button kz-v7-hide-tool',type:'button',icon:x[3],title:x[2],onclick:function(e){e.preventDefault();if(app.forum.attribute(x[0])===true)wrap(te,x[1]);}},x[2]),-35);
  });
 });
}
// Preserve the native composer and toolbar DOM. A guarded sizing calculation corrects the native
// height calculation when the toolbar is visually above the textarea.
var Composer=R('forum/components/Composer');
function resizeEditor(){
 var composer=document.querySelector('.Composer.visible:not(.minimized)');
 if(!composer)return;
 var te=composer.querySelector('.TextEditor');
 if(!te)return;
 var editor=te.querySelector('.Composer-flexible'), controls=te.querySelector('.TextEditor-controls');
 if(!editor||!controls||!te.classList.contains('kz-v7-editor-layout'))return;
 var cr=composer.getBoundingClientRect(),er=editor.getBoundingClientRect(),ar=controls.getBoundingClientRect();
 if(ar.bottom>er.top+2||cr.height<=0||er.width<=0)return;
 var vv=window.visualViewport,visibleBottom=vv?vv.offsetTop+vv.height:window.innerHeight;
 var style=getComputedStyle(editor),extra=style.boxSizing==='border-box'?0:(parseFloat(style.paddingTop)||0)+(parseFloat(style.paddingBottom)||0)+(parseFloat(style.borderTopWidth)||0)+(parseFloat(style.borderBottomWidth)||0);
 var size=Math.max(72,Math.floor(Math.min(cr.bottom,visibleBottom)-er.top-14-extra));
 // Compare the requested CSS value, not the potentially max-height-clamped box.
 if(editor.style.height!==size+'px')editor.style.height=size+'px';
}
var canMoveToolbar=!!(Composer&&Composer.prototype&&typeof Composer.prototype.updateHeight==='function');
if(canMoveToolbar)E(Composer.prototype,'updateHeight',function(){requestAnimationFrame(resizeEditor);});
// Show the footer on the actual configured home route only. Other routes retain their native layout.
var top=document.createElement('button');
top.type='button';top.className='kz-v7-scroll-top';top.title='Yukarı dön';top.setAttribute('aria-label','Yukarı dön');top.textContent='↑';top.hidden=true;
top.addEventListener('click',function(){window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});});
document.body.appendChild(top);
var scheduled=false;
function sync(){
 scheduled=false;syncHome();syncMotion();
 top.hidden=window.scrollY<650||document.body.classList.contains('ChatFullPage');
 if(canMoveToolbar){
  document.querySelectorAll('.Composer .TextEditor').forEach(function(el){
   if(!el.classList.contains('kz-v7-editor-layout'))el.classList.add('kz-v7-editor-layout');
  });
  resizeEditor();
 }
 // Suppress redundant empty last-discussion text only when it is the actual empty-state string.
 document.querySelectorAll('.CategoriesPage .TagCategory-lastDiscussion').forEach(function(el){
  var txt=(el.textContent||'').trim().toLocaleLowerCase('tr-TR');
  var empty=/^(hiç tartışma yok|no discussions|henüz konu yok)/i.test(txt);
  el.classList.toggle('kz-v7-empty-last',empty);
 });
}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(sync);}}
var observedRoute=String(m.route.get()||'');
var observer=new MutationObserver(function(records){
 var next=String(m.route.get()||'');if(next!==observedRoute){observedRoute=next;schedule();return;}
 if(records.some(function(r){return r.target===document.body||H.mutationTouches(r,'.Composer,.CategoriesPage .TagCategory-lastDiscussion,.kg-v4');}))schedule();
});
observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
window.addEventListener('scroll',function(){top.hidden=window.scrollY<650||document.body.classList.contains('ChatFullPage');},{passive:true});
window.addEventListener('resize',schedule,{passive:true});
window.addEventListener('popstate',schedule,{passive:true});
if(window.visualViewport)window.visualViewport.addEventListener('resize',schedule,{passive:true});
schedule();
// Refresh currently visible gated posts after a successful native like or reply.
// No fabricated reactions, automatic replies, or client-side unlocking.
var Post=R('common/models/Post'),O=H.O;
if(Post&&O&&typeof Post.prototype.save==='function'&&app.store){
 function enabled(){return app.forum.attribute('bb_hide_reply')===true||app.forum.attribute('bb_hide_like')===true;}
 function refresh(d,likedId){
  if(!enabled()||!app.session.user||!d||typeof d.id!=='function'||typeof app.viewingDiscussion!=='function'||!app.viewingDiscussion(d))return;
  var ids=[];
  var actor=app.session.user.id();
  (app.store.all('posts')||[]).forEach(function(p){
   if(ids.length>=12||!p||!p.id||!p.discussion||!p.contentHtml)return;
   var pd=p.discussion();
   if(!pd||String(pd.id())!==String(d.id()))return;
   if(likedId&&String(p.id())!==String(likedId))return;
   var html=p.contentHtml();
   if(likedId||typeof html==='string'&&/class=["'][^"']*\bbb-hide\b/i.test(html)){var id=H.safeRecordId(p.id());if(id&&!ids.includes(id))ids.push(id);}
  });
  if(!ids.length)return;
  if(!app.session.user||app.session.user.id()!==actor)return;
  app.store.find('posts',ids,{}, {errorHandler:function(){}}).then(function(){if(app.session.user&&app.session.user.id()===actor)m.redraw();}).catch(function(){});
 }
 O(Post.prototype,'save',function(original){
  var ctx=this;
  return H.observeNativeSave(original,ctx,Array.prototype.slice.call(arguments,1),function(post,snapshot){
   if(!enabled())return;
   var saved=post&&typeof post.discussion==='function'?post:ctx;
   var discussion=saved&&typeof saved.discussion==='function'?saved.discussion():null;
   if(!discussion||typeof discussion.id!=='function')return;
   refresh(discussion,snapshot.like&&typeof saved.id==='function'?saved.id():null);
  });
 });
}
}]);
})();


;
/* V7 extension UX: advisory title length and existing-tag suggestions.
   No tag creation, automatic publication, permission bypass or SEO metadata injection. */
(function(){
'use strict';
var KZ=window.KUZGUN_V5;if(!KZ||!KZ.add||KZ.mod_extensionUX)return;KZ.mod_extensionUX=true;
KZ.add([function extensionUX(){
var H=KZ.h;
if(!document.body)return;
var currentTitle='',scheduled=false;
function normalize(s){return String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('tr-TR').replace(/ı/g,'i').replace(/[^a-z0-9]+/g,' ').trim();}
function matches(title,name){
 var a=normalize(title),b=normalize(name);
 return b.length>=3&&(' '+a+' ').indexOf(' '+b+' ')>=0;
}
function titleState(value){var n=Array.from(String(value||'')).length;return {count:n,state:n<15?'short':n>120?'long':'ok'};}
function setText(el,s){if(el.textContent!==s)el.textContent=s;}
function syncTitle(){
 var input=document.querySelector('.Composer.visible:not(.minimized) .ComposerBody--discussion input.DiscussionComposer-title');
 if(!input){currentTitle='';return;}
 currentTitle=input.value||'';
 var host=input.closest('.item-discussionTitle');if(!host)return;
 var hint=host.querySelector('.kz-v7-title-hint');
 if(!hint){hint=document.createElement('div');hint.className='kz-v7-title-hint';hint.id='kz-v7-title-hint';var label=document.createElement('span');label.className='kz-v7-title-message';var count=document.createElement('span');count.className='kz-v7-title-count';hint.append(label,count);host.appendChild(hint);}
 var described=(input.getAttribute('aria-describedby')||'').split(/\s+/).filter(Boolean);if(!described.includes(hint.id)){described.push(hint.id);input.setAttribute('aria-describedby',described.join(' '));}
 var state=titleState(currentTitle);
 // Advisory values reflect the owner's confirmed 15/120 configuration. Server remains authoritative.
 if(hint.dataset.state!==state.state)hint.dataset.state=state.state;
 setText(hint.firstChild,state.state==='short'?'En az 15 karakter önerilir.':state.state==='long'?'120 karakteri aşmayın.':'Açıklayıcı konu başlığı');
 setText(hint.lastChild,state.count+' / 120');
}
function syncSuggestions(){
 var modal=document.querySelector('.TagDiscussionModal');
 if(!modal||modal.getClientRects().length===0)return;
 var list=modal.querySelector('.TagSelectionModal-list');if(!list)return;
 var count=0;
 list.querySelectorAll('.SelectTagListItem').forEach(function(row){
  var name=row.querySelector('.SelectTagListItem-name');
  // Only native, visible secondary tags currently allowed by the modal are eligible.
  var tag=app.store&&app.store.getById('tags',row.getAttribute('data-index'));
  var suggested=!!(name&&currentTitle&&tag&&typeof tag.isPrimary==='function'&&tag.isPrimary()===false&&typeof tag.isChild==='function'&&tag.isChild()===false&&typeof tag.canAddToDiscussion==='function'&&tag.canAddToDiscussion()===true&&!row.classList.contains('selected')&&matches(currentTitle,name.textContent));
  row.classList.toggle('kz-v7-suggested-tag',suggested);
  if(suggested)count++;
 });
 var note=modal.querySelector('.kz-v7-tag-note');
 if(!note){note=document.createElement('div');note.className='kz-v7-tag-note';list.parentNode.insertBefore(note,list);}
 setText(note,count?count+' mevcut etiket başlığınızla eşleşiyor. İsterseniz seçin.':'Konuya uygun mevcut etiketleri arayın ve seçin.');
}
function sync(){scheduled=false;syncTitle();syncSuggestions();}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(sync);}}
document.addEventListener('input',function(e){if(e.target&&e.target.matches&&e.target.matches('.DiscussionComposer-title,.TagSelectionModal input'))schedule();},true);
var observer=new MutationObserver(function(records){
 for(var i=0;i<records.length;i++){var r=records[i],el=r.target.nodeType===1?r.target:r.target.parentElement;
  if(el&&el.closest&&el.closest('.kz-v7-title-hint,.kz-v7-tag-note'))continue;
  if(H.mutationTouches(r,'.Composer,.TagDiscussionModal,.SelectTagListItem')){schedule();break;}
 }
});
observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
schedule();
}]);
})();
