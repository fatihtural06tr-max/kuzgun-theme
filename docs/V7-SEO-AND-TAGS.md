# KUZGUN V7 OBSIDIAN — SEO, konu etiketleri ve yayın kabul kriterleri
Tarih: 2026-12-14. Durum: geliştirme kapsamına dahil; canlı sunucu yapılandırması ve yayın onayı bekliyor. Ara sürüm kurulum kodu paylaşılmaz.

## Eklenti matrisi
- fof/seo: FreeFlarum v2 bakım kaydında mevcut. Flarum 2 uyumlu sunucuda sağlanan sürümü kullan; eski v17development SEO veya alternatif SEO motorunu eşzamanlı çalıştırma.
- fof/sitemap: FreeFlarum v2 bakım kaydında mevcut. robots.txt ve sitemap.xml tek yetkili üreticiye sahip olmalı. FoF SEO ile kurulu sürümlerin uyumunu ayrı ayrı kontrol et.
- flarum/tags: mevcut kategori ağacını koru; yönetici tarafından oluşturulan ikincil konu etiketleri kullan. Çocuk kategorilerin ikincil etiket limitine dahil olduğunu hesaba kat.
- datlechin/flarum-title-length, fof/synopsis, fof/discussion-templates: FreeFlarum v2 bakım kaydında listelenen yardımcı adaylar. Admin panelindeki sürümleri doğrula.
- ernestdefoe/hashtags: Flarum 2 için serbest hashtag ve otomatik tamamlama adayı. FreeFlarum katalog erişimi doğrulanmadı; zorunlu bağımlılık değil.
- fof/best-answer, fof/discussion-views: yapılandırılmış veri entegrasyonu adayı; canlı katalog ve sürüm doğrulaması gerekli.
- fof/anti-spam, fof/first-post-approval: UGC spam kontrolü; mevcut moderasyon izinlerini koru.
- forumaker/magicbb + flarum/likes: Hide Reply / Hide Thanks; SEO meta ve schema alanlarına kilitli içerik sızmamalı.

## Marka ve meta yapılandırması
Site adı: KUZGUN — Türk Siber Teşkilatı
Önerilen ana sayfa başlığı: KUZGUN | Türk Siber Güvenlik Forumu
Önerilen açıklama: Türkçe siber güvenlik, etik hacking, OSINT, adli bilişim, yazılım ve teknoloji topluluğu. Teknik rehberler, CTF, araştırmalar ve forum tartışmaları.
Dil: tr (mevcut dil paketine göre tr-TR locale ile uyumlu).
Varsayılan paylaşım resmi: KUZGUN markalı 1200×630 görsel; henüz üretilmedi ve yüklenmedi. Logo ve sosyal görseli karıştırma.
Başlık: konu adı + marka; meta açıklaması ilk herkese açık anlamlı paragraftan, gerekiyorsa moderatör düzenlemesi.
Canonical: gerçek Flarum rota URL'si; mevcut konu bağlantılarını topluca değiştirme. Google'a yeni sahte URL göndermeme.
Yapılandırılmış veri: DiscussionForumPosting, ProfilePage, CollectionPage, BreadcrumbList (kurulu sürüm sağlıyorsa), gerçek soru/cevap sayfalarında QAPage. Aynı sayfada ikinci bir schema üreticisi ekleme.
OG/Twitter: konuya özel başlık, açıklama, erişilebilir görsel. Özel/kapalı içeriği dahil etme.

## Etiket yönetimi
Birincil kategori = mevcut izin ve forum yapısı. İkincil etiket = konu hakkında kontrollü anahtar terim.
Öneri: konu başına 2–4 anlamlı konu etiketi, alt kategori dahil Flarum limitini ayrıca ayarla. Zorunlu minimum 0 ile başla; spam veya yanlış etiket kullanımını ölçtükten sonra gerekirse değiştir.
Önerilen etiket seçici: aranabilir, çoklu seçimli, mevcut gerçek etiketlere bağlı, seçili etiket çıkarılabilir, klavye erişilebilir. Başlıktan öneri yalnız kullanıcı onayına bağlı; otomatik yayın veya sahte veri yok.
Kategori listesini onlarca serbest etikete bölme. Aynı kavram için bir standart isim/slug. İndekslenebilir etiket sayfası ancak özgün açıklama ve yeterli gerçek içerik varsa; boş/ince filtre sayfaları indeks politikasına tabi.
Örnek: "Wireshark ile ağ trafiği analizi" → Ağ Güvenliği kategorisi, Wireshark + Paket Analizi + Ağ İzleme konu etiketleri.

## Gizlilik ve indeksleme
- Sadece herkese açık, yayınlanmış ve izinli içerik sitemap'e dahil edilmeli.
- Arama sonuçları, boş filtre sayfaları, özel mesaj/sohbet, ayarlar, giriş/kayıt ve yönetim ekranları: uygun erişim ve noindex politikasını sunucu tarafında uygula.
- Özel içeriği robots.txt ile korumaya çalışma; yetkilendirme şarttır. Noindex uygulanması gereken bir sayfanın Google tarafından taranabilir olması gerekebilir.
- Meta, JSON-LD, önizleme, sitemap, API ve e-posta/alıntı çıktılarında MagicBB ile kilitli metnin sızmadığını misafir ve yetkisiz test hesabı ile doğrula. Sızıntı varsa ilgili entegrasyon kapalı kalmalı.
- Kullanıcı bağlantılarında ugc/nofollow politikası; yeni kullanıcı spam profillerini indeksleme politikasına tabi tut. Meta keywords Google sıralama kriteri değildir. Anahtar kelime doldurma, otomatik sahte konular ve backlink spam yok.
- Hedef Core Web Vitals: LCP ≤2.5s, INP ≤200ms, CLS ≤0.1 (75. yüzdelik). Animasyonlar reduced-motion uyumlu ve mümkünse transform/opacity. Görsellere ölçü, ekran altına lazy-load, gereksiz ağ çağrısı yok.

## Yayın engelleri (tamamlanmadan final değil)
1. Yönetim panelinden mevcut eklenti/sürüm matrisi ve yetkiler doğrulanmalı; bu depodan PHP eklentisi kurulamaz.
2. robots.txt ve sitemap.xml gerçek HTTP yanıtı ve içeriği kontrol edilmeli. 2026-12-14 dış araçla ikisine erişim doğrulanamadı; 404 veya devre dışı oldukları varsayılmadı.
3. Google Search Console URL-prefix mülkü doğrulanmalı (uygun doğrulama yöntemi; doğrulama kodu uydurma). Gerçek sitemap gönderilmeli.
4. Ana sayfa, kategori, konu, profil, filtre ve gizli içerik örneklerinde kaynak HTML, tek canonical, robots, meta, schema ve paylaşım görseli doğrulanmalı.
5. Rich Results Test, Search Console URL Inspection ve PageSpeed Insights; mobil/masaüstü, misafir/üye/admin, açık/kısıtlı kategori testleri.
6. Ana sayfa dışı footer, editör, sohbet, rütbeler, gizli içerik ve etiket seçici görsel/işlevsel regresyonları geçmeli.
7. Sonuçlar belgelenmeden final dağıtım yok; Google'da sıralama veya indeks garantisi yok.

## Kaynaklar
- https://support.freeflarum.com/d/3/6
- https://discuss.flarum.org/d/39374-fof-seo
- https://docs.flarum.org/extensions/tags/
- https://next.flarum.org/extensions/ernestdefoe/hashtags
- https://developers.google.com/search/docs/appearance/structured-data/discussion-forum
- https://developers.google.com/search/docs/appearance/structured-data/profile-page
- https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
- https://developers.google.com/search/docs/crawling-indexing/special-tags
- https://developers.google.com/search/docs/essentials/spam-policies
