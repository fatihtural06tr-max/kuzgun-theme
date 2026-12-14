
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
        if (app.forum.attribute('canUseChat')) add('kzChat', 'fas fa-comment-dots', 'Sohbet', route('chat.index'), 50);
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
  var actCache = {};
  var actInflight = {};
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

  function actKey(tab) {
    return (app.session.user ? app.session.user.id() : 'guest') + ':' + tab.key;
  }
  function loadActivity(tab, force) {
    var key = actKey(tab);
    var c = actCache[key];
    if (!force && c && !c.error && Date.now() - c.at < ACT_TTL) return Promise.resolve(c);
    if (actInflight[key]) return actInflight[key];
    var params = { sort: tab.sort, page: { limit: tab.limit }, include: 'user,lastPostedUser,tags' };
    actInflight[key] = app.store
      .find('discussions', params, undefined, { errorHandler: function () {} })
      .then(function (list) {
        var arr = Array.prototype.slice.call(list || []).filter(Boolean);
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
        actCache[key] = { at: Date.now(), ids: [], error: (e && e.status) || 'network' };
        return actCache[key];
      })
      .then(function (res) {
        delete actInflight[key];
        m.redraw();
        return res;
      });
    return actInflight[key];
  }

  function makeActivityComponent() {
    if (!C.Component) return null;
    var Comp = C.Component;
    class KzActivity extends Comp {
      oninit(vnode) {
        super.oninit(vnode);
        this.tab = ACT_TABS.filter(function (t) { return t.key === KZ.activityTab; })[0] || ACT_TABS[0];
        loadActivity(this.tab, false);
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
        if (!state && loading) body = m('div.kz-act-state', C.LoadingIndicator ? m(C.LoadingIndicator, { size: 'small', display: 'inline' }) : 'Yükleniyor…');
        else if (state && state.error) {
          body = m('div.kz-act-state.kz-act-error', [
            icon('fas fa-exclamation-triangle'),
            m('span', state.error === 'network' ? ' Bağlantı kurulamadı.' : ' Etkinlikler yüklenemedi (' + state.error + ').'),
            m('button.Button.Button--link.kz-act-retry', { type: 'button', onclick: function () { loadActivity(tab, true); } }, 'Tekrar dene'),
          ]);
        } else if (state) {
          var rows = state.ids
            .map(function (id) { return app.store.getById('discussions', id); })
            .filter(function (d) { return d && !(d.isHidden && d.isHidden()); });
          body = rows.length
            ? m('ol.kz-act-list', rows.map(function (d) { return self.row(d, tab); }))
            : m('div.kz-act-state', tab.key === 'unanswered' ? 'Yanıt bekleyen konu yok.' : 'Henüz gösterilecek etkinlik yok.');
        } else body = m('div.kz-act-state', '');

        return m('section.kz-activity', { 'aria-label': 'Son Aktiviteler' }, [
          m('header.kz-act-head', [
            m('h2.kz-act-title', [icon('fas fa-bolt'), ' Son Aktiviteler']),
            m('button.Button.Button--icon.Button--link.kz-act-refresh', {
              type: 'button', 'aria-label': 'Yenile', title: 'Yenile', disabled: loading,
              onclick: function () { loadActivity(tab, true); },
            }, icon(loading ? 'fas fa-circle-notch fa-spin' : 'fas fa-sync-alt')),
          ]),
          m('div.kz-act-tabs', { role: 'tablist' }, ACT_TABS.map(function (t) {
            var on = t.key === tab.key;
            return m('button.kz-act-tab', {
              type: 'button', role: 'tab', 'aria-selected': on ? 'true' : 'false', className: on ? 'is-active' : '',
              onclick: function () { self.select(t); },
            }, [icon(t.icon), m('span', t.label)]);
          })),
          m('div.kz-act-body', { role: 'tabpanel', 'aria-busy': loading ? 'true' : 'false' }, body),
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
              m('span.kz-act-time', C.humanTime(time)),
            ]),
          ]),
          m('div.kz-act-count', { title: isPosts || tab.key !== 'popular' ? 'Yanıt sayısı' : 'Yanıt sayısı (en çok)' }, [m('b', fmt(replies)), m('span', 'yanıt')]),
        ]);
      }
    }
    return KzActivity;
  }

  function featActivity() {
    var Activity = makeActivityComponent();
    if (!Activity) return;
    E('ext:fof/categories/forum/components/CategoriesPage', 'contentItems', function (items) {
      if (!items.has('kzActivity')) items.add('kzActivity', m(Activity), 200);
    });
  }

  KZ.add([featNav, featSession, featSettings, featActivity]);
})();
