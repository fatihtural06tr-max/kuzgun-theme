# Testi tekrarlama

Depo kökünden Node 22+ ve Chromium ile çalıştırın. İlk üç komut derleme, test bağımlılıkları ve bağımsız alan denetimini hazırlar. Sonuncusu gerçek Mithril ve sentetik Flarum yüzeyi kullanır. CI yalnız bu çevrimdışı sürümü çalıştırır. Test paketleri siteye yüklenmez.

```sh
node scripts/unified.mjs build
node scripts/unified.mjs local
node tests/unified.mjs
# The following pinned SRI test requires a real commit and original asset history.
node scripts/unified.mjs release "$(git rev-parse HEAD)"
npm ci --prefix tests/browser --ignore-scripts
node tests/unified.mjs
CHROME_BIN=/usr/bin/chromium node tests/browser/check.mjs
```

## Gerçek istemcinin yerel tekrarı

Python Playwright ile çalışır. KUZGUN_REPLAY özel, depo dışı, yazılabilir bir test klasörüdür. Hakları doğrulanmış aynı forum sürümünün girişsiz, anonimleştirilmiş sayfa kayıtları ve tarayıcı dosyaları gerekir. Üretim oturumu, kişisel veri veya özel ileti kullanmayın. Bu malzemeler ve üçüncü taraf kaynak kodu dağıtımda yoktur. Görünüm sağlayıcısının HTML sınırları değişirse ayrıştırma kuralını tekrar inceleyin.

- Alan adının kök sayfası `0`, tüm konular `all`, test konusu `topic`, örnek kategori `t_teskilat-duyurulari`. Her HTML içinde flarum-json-payload bulunmalı. Tek sentetik konu 1, yazar 1. Referans başlangıç HTML'inde kzHeaderWrap, app, kz-footer-home-only ve modal sınırları var.
- forum.js, forum-tr.js, forum.css, kullanılan logo ve fontlar, revizyon manifestindeki kullanılan genel JS parçaları kendi dosya adlarıyla dizinde bulunmalı. Örnekler CategoriesPage, PostStream, PostStreamScrubber, Composer, ReplyComposer, DiscussionComposer, LogInModal, SearchModal, SettingsPage, TagDiscussionModal, TagSelectionModal ve flarum-emoji emojiMap. Tarayıcının bütün istekleri yerel karşılanır veya iptal edilir. İstemci kodu güvenilir bir test kaydından gelmelidir.
- `python tests/replay/sweep.py chromium firefox webkit` her ekranda 8 genişliğe geçer. WEBKIT_BIN gerekirse WebKit çalıştırıcısını seçer. `python tests/replay/flow.py` dokunma akışını sınar. Yazılan JPEG dosyaları aynı özel dizinde kalır. Şahıs veya oturum verisi içermediği doğrulanmadan paylaşmayın. Uygulama testlerinde API yazmaları taklit edilir. Gerçek giriş ve sunucu yetkileri kapsam dışı.

Kaynak SHA-256 değerleri forum.js için `011d48fc1217d47b2670cd064f902495214b4872b6285dee68931b4416f1adad`, forum.css için `5db8b6f1e5c421d65886b426dbfecf5250e38e2f7e3cfccf8e0d1acf701f646f`, CategoriesPage.js için `f6e5877b3687dd9dad43906d899b5fa993b0c2321d33419716672956445f6ad3`.
