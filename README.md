# KUZGUN 2.1 RC — temiz kurulum

Varsayılan OBSIDIAN, alternatif FOREST. İki paleti birlikte kullanmayın. Önce deneme forumunda uygulayın.

1. Görünüm alanlarının, eklentilerin ve renk ayarlarının yedeğini alın.
2. install/custom-header.html (veya install/forest/custom-header.html) ve install/custom-footer.html dosyalarını ilgili alanlara yapıştırın. Eski tema CSS/JS ve eski bağlantıları kaldırın; ilgisiz özel kodlar korunur.
3. Koyu mod, renkli header kapalı, FoF Categories kompakt mobil kapalı. Panelde doğrulanmadı.
4. CDN engellenirse install/local-header.html + install/custom-css.txt (veya forest/custom-css.txt) + install/custom-footer.html. Görseller de engellenirse offline-header.html ve offline-footer.html. Panel boyut sınırlarını aşmaya çalışmayın.
5. Hareket, bağlantı, profil, editör, moderasyon, rol ve içerik görünürlüğü testlerini deneme forumunda tekrarlayın.

CSS commit: 11e22fa5d8f2d1e123a5fdfb57abe99cd91fc35d; SRI dosyaları install/ altında. Ek denetim: docs/AUDIT-2.1.md. Önceki aday araştırma ve test raporları: https://github.com/fatihtural06tr-max/kuzgun-theme/tree/80d4082542e3bb46c0bd047eda6f6c8b9741ec1a/docs .

Açık: Hide Content beğeni sonrası durum senkronizasyonu, çekirdek bağımlılıkları, gerçek FreeFlarum sürümü/paneli ve iç içe bağlantı semantiği. Canlı güvenlik onayı yok. Eski canlı ve main dalları değiştirilmedi. Geri dönüş için install/rollback/ ve kendi panel yedeğinizi kullanın.
