# Kaynak ve canlı envanteri

17.12.2026, oturumsuz Chromium. https://siberkuzgun.freeflarum.com/ 200. Varsayılan main 29eb24a, kuzgun-live 949f84dd871718bb39da7210af3411481cf1814a. Öncekiler b0466b6, 65709cb, 37b7adb. Eski dalda README, kök kurulum parçaları, install/live-css ve live/theme.css ile theme.json var. Eski kurulum header’ı değişken dalı gösterirken canlı link 949f84d ile sabit. Eski CSS 22.515 bayt, SHA-256 38dd843050db4289378d18f6eefbf9ce8bef71da783077a72e9947d89045f783. Bağımsız theme-v6 bağlantısı görülmedi.

Ana sayfa CategoriesPage, üç ana başlık ve toplam 30 TagCategory-name. Sabit konular, etkin konular, istatistik ve çevrimiçi widget’ları ile WelcomeHero mevcut. /tags TagsPage, /all ile ?sort=newest ve ?sort=latest IndexPage olarak 200. Son konu /d/1-deneme, ilk alt kategori /t/teskilat-duyurulari, kullanıcı hedefi /u/ altında. Footer Instagram adresi canlı HTML’den korundu, harici hesap sahipliği sınanmadı.

Genel API nesnesinde themePrimaryColor #005B87, themeSecondaryColor #0D1117. categories.fullPageDesktop ve parentRemoveIcon ile parentRemoveLastDiscussion açık. compactMobile, keepTagsNav, parentRemoveDescription, parentRemoveStats ve childBareIcon kapalı. Bunlar gözlem, zorunlu ayar listesi değildir. Koyu şema ve renksiz üst bar yerel test koşulu. Hesap tercihleri ve admin sürüm numaraları bilinmiyor. Likes, Categories, badges, forum widgets, online users, statistics ve HTML widget modülleri görüldü. Hide Content istemci kaydı görülmedi, sunucu tarafındaki kurulum çıkarılamaz.

|Öğe|390 px dokunmatik|1440 px masaüstü|
|---|---|---|
|Banner|105,84 px, relative, hidden|128,80 px|
|App|4711,88 px, min 844, padding 46/0/12|3322,33 px, padding 52/0/50|
|App-content|4653,88 px, min 798, alt 12|3220,33 px, alt 0|
|content ve CategoriesPage|4641,88 px|Page-content liste bölümü 2391 px|
|Online widget|93,11 px|112,61 px|
|Footer|377,98 px, static|326,61 px|

Ölçümler farklı oturumlara ait. 390 px gerçek touch ölçümünden ayrı daraltılmış masaüstünde 15 px kaydırma çubuğu vardı. .CategoriesPage-content yerine .Page-container > .Page-content görülüyor. Bu yapı 2.0.2 yerel örneğiyle eşleşti. 1.8.23’te .CategoriesPage-content var, widget’lar /all üzerinde. Üretim çekirdeğinin tam sürümü çıkarılamadı. Üretimdeki tüm CSS kazananlarının DevTools dökümü ve atıf ölçüsü mevcut değil. Mobil .App ve .App-content alt boşluğunda eski CSS’in 12+12 px kuralı, masaüstünde çekirdek 50 px etkili. Eski ::before kg17Ambient 13s running, z-index -1, mobil daraltmada 525 × 146,78. Grup kg17CategorySheen 9s running. İlk ekranda hareketin az algılanmasının tek nedeni katman sırası olarak doğrulanmadı.

## Kaynaklar

- https://github.com/flarum/framework/blob/1.x/framework/core/js/src/forum/components/DiscussionListItem.tsx — mainView ve sayaç ayrı.
- https://github.com/FriendsOfFlarum/categories/tree/1.0.0 — Category.tsx, LastDiscussionWidget.tsx ve resources/less/forum.less incelendi. Kullanıcı ve son gönderi yerel Link. Kompakt ayarda iç içe gruplar ve açma oku var.
- https://docs.freeflarum.com/en/faq — eklenti eklemek için sağlayıcı talep süreci. Özel Composer kurulumu varsayılmadı.
- https://github.com/datlechin/flarum-bbcode-hide-content — LOGIN, LIKE, REPLY. Yerelde 0.1.6 PHP serileştiricisi incelendi. 2.x’e uyum varsayılmadı.
- https://commons.wikimedia.org/wiki/File:Flag_of_Turkey.svg — kamu malı geometrik çizim, 90000 × 60000, kırmızı #e30a17. SVG yerel, başlığı Türkçeleştirildi. CSS dalgası ve ışık geçişi ayrı.
- e84578071ccfc25618e45f6a6976a38ecb37338d altındaki özgün WebP’ler CDN ile bayt düzeyinde aynı. Amblem RGB 256², banner 640 × 213. main assets/logos/banner.png 2172 × 724, alfa kısmi, içte koyu doku var. Amblem diski korunup yazı, çizgi ve ay yıldız bölgelerine yerel alfa maskesi uygulandı. 780 × 222 WebP alfa 0–255. [Açık ve koyu kontrol](../previews/logo.png). Açık zeminde açık harfler düşük kontrastlı, varlık koyu kullanım için. İçte küçük doku kalıntıları mümkün. Kaynak silinmedi.
