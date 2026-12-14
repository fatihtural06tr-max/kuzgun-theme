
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
      if (tag && items.has('tags')) items.remove('tags');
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
      var color = g.color && g.color();
      return m('span.kz-ut.kz-ut--group', { style: color ? { '--kz-group': color } : null }, [g.icon && g.icon() ? icon(g.icon()) : null, ' ', g.nameSingular()]);
    });
  }
  function rankBadges(user) {
    return userRanks(user).map(function (r) {
      var color = r.color && r.color();
      return m('span.kz-rank', { style: color ? { '--kz-rank': color } : null }, r.name && r.name());
    });
  }
  function userStats(user) {
    if (!user) return [];
    var out = [];
    var joined = user.joinTime && user.joinTime();
    if (joined) out.push(['Katılım', joined.toLocaleDateString('tr-TR', { month: 'short', year: 'numeric' })]);
    var cc = num(user.commentCount && user.commentCount());
    if (cc !== null) out.push(['Mesaj', fmt(cc)]);
    if (app.forum.attribute('gamificationExtensionEnabled')) {
      var pts = num(user.attribute('points'));
      if (pts !== null) out.push(['Puan', fmt(pts)]);
    }
    return out;
  }
  function shareLink(url, title) {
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
      var url = app.forum.attribute('baseUrl') + app.route.post(post);
      items.add('kzPostNumber', m('div.kz-postref', [
        m('button.Button.Button--icon.Button--link.kz-share', {
          type: 'button', 'aria-label': 'Paylaş', title: 'Paylaş',
          onclick: function (e) { e.preventDefault(); shareLink(url, d ? d.title() : document.title); },
        }, icon('fas fa-share-alt')),
        m('a.kz-postnum', { href: app.route.post(post), title: 'Gönderi bağlantısı', onclick: function (e) {
          if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
          e.preventDefault();
          m.route.set(app.route.post(post));
        } }, '#' + post.number()),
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
  var card = { host: null, user: null, anchor: null, open: false, hoverT: 0, leaveT: 0, scrollY: 0, fetched: {} };

  function featMemberCard() {
    var CP = R('forum/components/CommentPost');
    if (!C.UserCard) return;
    if (CP && O) {
      O(CP.prototype, 'listenForCard', function () {});
    }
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
      if (!a || a.closest('.kz-member-card')) return null;
      return a;
    }
    function slugOf(a) {
      var s = a.getAttribute('data-kz-card');
      if (s) return s;
      var href = a.getAttribute('href') || '';
      var mm = /\/u\/([^/?#]+)/.exec(href);
      return mm ? decodeURIComponent(mm[1]) : null;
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
      if (!touchMode()) return;
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (card.open && card.anchor === a) { e.preventDefault(); e.stopPropagation(); closeCard(); return; }
      e.preventDefault();
      e.stopPropagation();
      openCard(a, slugOf(a));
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
      if (card.open) card.leaveT = setTimeout(closeCard, 300);
    });
    document.addEventListener('pointerdown', function (e) {
      if (!card.open) return;
      if (e.target.closest && (e.target.closest('.kz-member-card') || anchorOf(e.target) === card.anchor)) return;
      if (e.target.closest && e.target.closest('.Modal, .modal')) return;
      closeCard();
    }, true);
    document.addEventListener('keydown', function (e) {
      if (card.open && (e.key === 'Escape' || e.key === 'Esc')) {
        var a = card.anchor;
        closeCard();
        if (a && a.focus) a.focus();
      }
    });
    window.addEventListener('scroll', function () {
      if (card.open && Math.abs(window.pageYOffset - card.scrollY) > 60) closeCard();
    }, { passive: true });
    window.addEventListener('resize', function () { if (card.open) closeCard(); });
    window.addEventListener('orientationchange', function () { if (card.open) closeCard(); });
    window.addEventListener('popstate', function () { if (card.open) closeCard(); });
    if (window.visualViewport) visualViewport.addEventListener('resize', function () { if (card.open) closeCard(); });
    document.addEventListener('focusin', function (e) {
      if (card.open && e.target && e.target.matches && e.target.matches('input, textarea, [contenteditable="true"]') && !e.target.closest('.kz-member-card')) closeCard();
    });
  }

  function findUserBySlug(slug) {
    if (!slug) return null;
    var all = app.store.all('users');
    for (var i = 0; i < all.length; i++) if (all[i].slug() === slug || all[i].username() === slug) return all[i];
    return null;
  }

  function openCard(anchor, slug) {
    var user = findUserBySlug(slug);
    if (!user) {
      if (!slug) return;
      app.store.find('users', slug, { bySlug: true }, { errorHandler: function () {} }).then(function (u) {
        if (u && document.contains(anchor)) openCard(anchor, u.slug());
      }).catch(function () {});
      return;
    }
    if (!card.host) {
      card.host = document.createElement('div');
      card.host.className = 'kz-card-host';
      document.body.appendChild(card.host);
      m.mount(card.host, {
        view: function () {
          if (!card.open || !card.user) return null;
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
    m.redraw.sync();
    positionCard();
    var id = user.id();
    if (!card.fetched[id] || Date.now() - card.fetched[id] > 300000) {
      card.fetched[id] = Date.now();
      app.store.find('users', id, {}, { errorHandler: function () {} }).then(function () {
        if (card.open) { m.redraw.sync(); positionCard(); }
      }).catch(function () {});
    }
  }
  function positionCard() {
    if (!card.open || !card.host) return;
    var el = card.host.querySelector('.kz-member-card');
    if (!el || !card.anchor || !document.contains(card.anchor)) return;
    var vw = document.documentElement.clientWidth;
    var vh = window.innerHeight;
    var w = Math.min(360, vw - 24);
    el.style.width = w + 'px';
    var r = card.anchor.getBoundingClientRect();
    var h = el.offsetHeight;
    var left = Math.max(8, Math.min(r.left, vw - w - 8));
    var top = r.bottom + 8;
    if (top + h > vh - 8 && r.top - h - 8 > 8) top = r.top - h - 8;
    if (top + h > vh - 8) top = Math.max(8, vh - h - 8);
    el.style.left = Math.round(left) + 'px';
    el.style.top = Math.round(top) + 'px';
    el.style.maxHeight = vh - 16 + 'px';
  }
  function closeCard() {
    clearTimeout(card.hoverT);
    clearTimeout(card.leaveT);
    if (!card.open) return;
    card.open = false;
    card.anchor = null;
    m.redraw();
  }
  KZ.closeCard = closeCard;

  /* ---------- 8) profil ---------- */
  function featProfile() {
    var UP = R('forum/components/UserPage');
    if (!UP) return;
    E(UP.prototype, 'show', function () {
      closeCard();
    });
  }

  KZ.add([featDiscussionList, featHero, featPosts, featMemberCard, featProfile]);
})();
