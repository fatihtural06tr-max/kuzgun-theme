
/* KUZGUN TEMA v5.0 - modul: editor (cekirdek modulden SONRA gelmeli) */
(function () {
  'use strict';
  var KZ = window.KUZGUN_V5;
  if (!KZ || !KZ.add || KZ['mod_editor']) return;
  KZ['mod_editor'] = true;
  var H = KZ.h, C = H.C;
  var warn = H.warn, safe = H.safe, R = H.R, hasRoute = H.hasRoute, route = H.route, homeHref = H.homeHref, num = H.num, fmt = H.fmt, isPhone = H.isPhone, userGroups = H.userGroups, memberGroupName = H.memberGroupName, userRanks = H.userRanks, primaryTag = H.primaryTag, parentTag = H.parentTag, icon = H.icon;
  function E() { return H.E.apply(null, arguments); }
  function O() { return H.O.apply(null, arguments); }

  /* ---------- 9) editor ---------- */
  var COLORS = [
    ['Kırmızı', '#E05252'], ['Turuncu', '#E8913A'], ['Sarı', '#E6C84A'], ['Yeşil', '#3FB27F'],
    ['Turkuaz', '#00A3E0'], ['Mavi', '#2F6FDB'], ['Mor', '#9B6BDF'], ['Gri', '#B8C4D0'],
  ];
  var SIZES = [['Küçük', 12], ['Normal', 15], ['Büyük', 20], ['Çok büyük', 26]];

  function editorOf(te) {
    return te && te.attrs && te.attrs.composer && te.attrs.composer.editor;
  }
  function wrapSel(te, open, close) {
    var ed = editorOf(te);
    if (!ed || !ed.getSelectionRange) return;
    var r = ed.getSelectionRange();
    var s = Math.min(r[0], r[1]), e = Math.max(r[0], r[1]);
    ed.insertAt(e, close, true);
    ed.insertAt(s, open, true);
    if (ed.setSelectionRange) ed.setSelectionRange(s + open.length, e + open.length);
    else if (ed.moveCursorTo) ed.moveCursorTo(e + open.length);
  }
  function insertBlock(te, text) {
    var ed = editorOf(te);
    if (!ed) return;
    var r = ed.getSelectionRange();
    var pos = Math.max(r[0], r[1]);
    ed.insertAt(pos, text, true);
  }

  function makeVideoModal() {
    if (!C.Modal) return null;
    class KzVideoModal extends C.Modal {
      oninit(vnode) {
        super.oninit(vnode);
        this.url = '';
        this.err = '';
      }
      className() { return 'KzVideoModal Modal--small'; }
      title() { return 'Video ekle'; }
      content() {
        var self = this;
        return m('div.Modal-body', [
          m('p.helpText', 'YouTube bağlantısını yapıştırın. Bağlantı gönderide oynatıcı olarak gösterilir.'),
          m('div.Form-group', [
            m('input.FormControl', {
              type: 'url', inputmode: 'url', placeholder: 'https://www.youtube.com/watch?v=…', value: this.url,
              oninput: function (e) { self.url = e.target.value; self.err = ''; },
            }),
            this.err ? m('p.kz-form-err', this.err) : null,
          ]),
          m('div.Form-group', m(C.Button, { className: 'Button Button--primary Button--block', type: 'submit' }, 'Ekle')),
        ]);
      }
      onsubmit(e) {
        e.preventDefault();
        var u = (this.url || '').trim();
        if (!/^https?:\/\/(www\.|m\.)?(youtube\.com\/(watch\?|shorts\/|embed\/)|youtu\.be\/)/i.test(u)) {
          this.err = 'Geçerli bir YouTube bağlantısı girin.';
          return;
        }
        var cb = this.attrs.onInsert;
        this.hide();
        if (cb) cb(u);
      }
    }
    return KzVideoModal;
  }

  function featEditor() {
    var TE = R('common/components/TextEditor');
    if (!TE || !C.Dropdown || !C.Button) return;
    var VideoModal = makeVideoModal();

    E(TE.prototype, 'toolbarItems', function (items) {
      var te = this;
      if (!this.attrs.composer) return;
      var rich = !!this.tiptapEditor;
      var tt = this.tiptapEditor;
      function btn(label, ic, fn, cls) {
        return m(C.Button, {
          className: 'Button Button--link kz-fmt-item' + (cls ? ' ' + cls : ''), icon: ic, type: 'button',
          onclick: function (e) { e.preventDefault(); safe('fmt', fn); },
        }, label);
      }
      var list = [];
      if (rich && tt) {
        list.push(btn('Geri al', 'fas fa-undo', function () { tt.chain().focus().undo().run(); }));
        list.push(btn('Yinele', 'fas fa-redo', function () { tt.chain().focus().redo().run(); }));
        list.push(btn('Biçimi temizle', 'fas fa-remove-format', function () { tt.chain().focus().unsetAllMarks().clearNodes().run(); }));
        list.push(m(C.Separator));
      }
      list.push(btn('Altı çizili', 'fas fa-underline', function () { wrapSel(te, '[u]', '[/u]'); }));
      list.push(btn('Ortala', 'fas fa-align-center', function () { wrapSel(te, '[center]', '[/center]'); }));
      list.push(m('span.kz-fmt-head', { itemClassName: 'Dropdown-header' }, 'Yazı rengi'));
      list.push(m('div.kz-swatches', { itemClassName: 'kz-swatchRow' }, COLORS.map(function (c) {
        return m('button.kz-swatch', {
          type: 'button', title: c[0], 'aria-label': 'Renk: ' + c[0], style: { '--sw': c[1] },
          onclick: function (e) { e.preventDefault(); wrapSel(te, '[color=' + c[1] + ']', '[/color]'); },
        });
      })));
      list.push(m('span.kz-fmt-head', { itemClassName: 'Dropdown-header' }, 'Yazı boyutu'));
      SIZES.forEach(function (s) {
        list.push(btn(s[0] + ' (' + s[1] + ')', 'fas fa-text-height', function () { wrapSel(te, '[size=' + s[1] + ']', '[/size]'); }));
      });
      list.push(m(C.Separator));
      if (VideoModal) {
        list.push(btn('Video (YouTube)', 'fab fa-youtube', function () {
          app.modal.show(VideoModal, { onInsert: function (url) { insertBlock(te, '\n' + url + '\n'); } }, true);
        }));
      }
      if (!rich) {
        list.push(btn('Tablo', 'fas fa-table', function () {
          insertBlock(te, '\n\n| Başlık 1 | Başlık 2 |\n|---|---|\n| Hücre | Hücre |\n\n');
        }));
      }
      items.add('kzFormat', m(C.Dropdown, {
        className: 'kz-fmt',
        buttonClassName: 'Button Button--icon Button--link kz-fmt-toggle',
        menuClassName: 'kz-fmt-menu',
        icon: 'fas fa-palette',
        label: '',
        accessibleToggleLabel: 'KUZGUN biçimlendirme menüsü',
        tooltip: undefined,
      }, list), -20);
    });


  }

  KZ.add([featEditor]);
})();
