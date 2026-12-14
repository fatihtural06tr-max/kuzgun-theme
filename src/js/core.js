
/* KUZGUN TEMA v5.0 - Flarum 2.0.2 - yalnizca forum arayuzu, yonetim paneline dokunmaz */
(function () {
  'use strict';
  if (window.KUZGUN_V5) return;
  var KZ = (window.KUZGUN_V5 = { version: '6.0.0-rc.1', registered: false, booted: false, inited: false, feats: [], h: {} });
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
    if (window.console && console.warn) console.warn('[KUZGUN] ' + where, e);
  }
  function safe(where, fn, ctx, args) {
    try {
      return fn.apply(ctx, args || []);
    } catch (e) {
      warn(where, e);
    }
  }
  function canRegister() {
    return !!(window.app && window.flarum && flarum.reg && typeof flarum.reg.get === 'function' && app.initializers && typeof app.initializers.add === 'function');
  }
  function run() {
    if (KZ.booted) return;
    KZ.booted = true;
    safe('init', init);
  }
  function register() {
    if (KZ.registered) return true;
    if (!canRegister()) return false;
    KZ.registered = true;
    if (app.forum) {
      run();
      safe('redraw', function () { m.redraw(); });
    } else {
      app.initializers.add('kuzgun-theme', run, -100);
    }
    return true;
  }
  /* ---------- ortak yardimcilar ---------- */
  var E, O, C = {};

  function R(id, ns) {
    try {
      return flarum.reg.get(ns || 'core', id);
    } catch (e) {
      return undefined;
    }
  }
  function hasRoute(name) {
    return !!(app.routes && app.routes[name]);
  }
  function route(name, params) {
    if (!hasRoute(name)) return null;
    try {
      return app.route(name, params || {});
    } catch (e) {
      return null;
    }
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
    return groups.filter(function (g) {
      return g && g.id && g.id() !== '2' && g.id() !== '3';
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
    var tags = (d.tags && d.tags()) || [];
    tags = tags.filter(Boolean);
    var child = tags.filter(function (t) { return t.parent && t.parent(); })[0];
    var prim = tags.filter(function (t) { return t.position && t.position() !== null; })[0];
    return child || prim || tags[0] || null;
  }
  function parentTag(tag) {
    var p = tag && tag.parent && tag.parent();
    return p || null;
  }

  /* ---------- baslatma ---------- */
  function init() {
    var ext = R('common/extend');
    if (!ext || !ext.extend) return warn('init', 'extend bulunamadi');
    E = ext.extend;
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

    document.documentElement.classList.add('kz-v5');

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

  if (!register()) {
    var bootWatch = new MutationObserver(function () {
      if (register()) bootWatch.disconnect();
    });
    bootWatch.observe(document.documentElement, { childList: true, subtree: true });
    document.addEventListener('DOMContentLoaded', function () {
      if (register()) bootWatch.disconnect();
    });
    window.addEventListener('load', function () {
      bootWatch.disconnect();
      register();
    });
  }

})();
