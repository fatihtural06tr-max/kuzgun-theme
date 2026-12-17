# Doğrulama · 17 Aralık 2026

CSS 695708b5c5067e35a52724b39fc3e0ac4ed2f2ef, görseller 2bf0df9c340cd56e7b32cb82c7fb8d3ad4c8fc26. Linux, Python 3.12, Playwright 1.62.0, Chromium 156.0.8078.79 ve Firefox 153.0. İki ayrı temiz tarayıcı oturumu aynı geliştirici tarafından çalıştırıldı. Bağımsız insan denetimi yapılmadı.

Yerel uygulama PHP 8.3.37 ve MariaDB 11.4.14. Flarum 2.0.2, Tags 2.0.2, Categories 2.0.1, forum-widgets-core 2.0.2, online-users-widget ve forum-statistics-widget 2.0.0, Türkçe 2.0.9. PHP geliştirme sunucusu. 2.x CLI, MySQL sürücü seçimi ile MariaDB farkını ve önerilen 11.8 altı sürümü bildirdi. Bu kurulum dağıtılmıyor. Ek ortam Flarum 1.8.23, Tags 1.8.8, Categories 1.0.0, Likes 1.8.1, Mentions 1.8.7, Hide Content 0.1.6 ve Türkçe 1.45.13. Yalnız sentetik içerik. Canlı forumda ilk görünüm ve genel rotalar dışında işlem yok.

|Denetim|Sonuç ve sınır|Kanıt|
|---|---|---|
|İki tema · 320, 360, 375, 390, 412, 430, 768, 1024, 1280, 1440|40 PASS. Her genişlikte ana sayfa, 390/1440’ta ayrıca kategori, liste, konu, profil ve etiketler. Pozitif yatay taşma ve JS sayfa hatası yok. Eski sürüm 12 kayıt.|[Ölçümler](evidence/screens.jsonl), [eski](evidence/old.jsonl)|
|Yerel Flarum 2 Obsidian fare, dokunma, Ctrl, Tab/Enter|Chromium 34 PASS, mobil son konu avatarı yerel CSS ile görünmediği için 1 N/A. Firefox masaüstü 18 PASS. Son Chrome tekrarı 34 PASS, 1 N/A.|[İlk düzeltme](evidence/nav.jsonl), [tekrar](evidence/nav-final.jsonl), [Firefox](evidence/firefox.jsonl)|
|Sabit kopya, DPR 2, dokunma, durdurma, matematik fonksiyonları|Chromium ve Firefox × iki tema, 4 PASS. Ad, son konu, kullanıcı ve iki pasif hedef. Örnek sayfalar arası linkler.|[Kayıt](evidence/fixture.txt)|
|Açık menü, giriş, yatay, yüksek yakınlaştırma|Çekmece ve giriş açıldı. 844 × 390, uzun başlık ve CSS zoom %200 ile ölçülen scroll/client 844/844. Gerçek sistem klavyesi ve tarayıcı zoom kontrolü NOT RUN.|[Ek ölçüm](evidence/extra.txt)|
|Moderatör|2.x Ekin oturum açtı. Sola kaydırınca menü açıldı, URL /all kaldı. Yeni tartışma editörü görünür. Moderasyon kararı uygulanmadı.|[Kaydırma](../previews/swipe.png), [editör](../previews/editor.png)|
|Hareket|34,24 s WebM, 66 örnek, 32,5 s ölçüm. 0, 6, 12, 18, 24’te sırasıyla 1, 2, 3, 4, 1. 114 px sabit. Durdurma ve azaltma ilk metne döndü.|[Video](../previews/motion.webm), [computed](evidence/motion.json), [piksel](evidence/metrics.txt)|
|Erişilebilirlik|4 axe çalışması tekrarında otomatik ihlal yok. Tüm forum için uygunluk belgesi değildir.|[Ayrıntı](ACCESSIBILITY.md)|
|HTML, CSS ve XML|html5lib strict, tinycss2, css-tree ve gerçek tarayıcı doğrulaması. Tekrarlı keyframe yok. Üç important, iki FoF satır rengi ve ikon için.|[Sonuç](evidence/lint.txt)|
|CDN ve hata halleri|9 tarayıcı senaryosu. İki renk, aynı bağlamda tekrar yükleme, eski ve yeni sürüm, gömülü fallback, eksik CSS, yanlış MIME ve yanlış SRI.|[Ağ](evidence/release.jsonl)|
|Rol matrisi|33 PASS, 2 FAIL. İki başarısızlık beğeni sonrası açık sekmede eski görünüm.|[Rapor](SECURITY-TEST-REPORT.md)|

## İlk koşudaki sorunlar

- [İlk navigasyon](evidence/nav-first.jsonl) 8 FAIL. display:contents zaman düğümünde kutu yoktu, metin aralığı ölçüldü. Yerel Flarum pushState ile /d/8-kuzgun-forumuna-hos-geldiniz/2 yolunu açıp aynı konunun üstü görünürken replaceState ile adresi kısalttı. İkinci koşu tek push, doğru ilk URL ve 2. gönderinin DOM’da olması şartlarını ayrı sınadı. Ebeveyn kategoriye geçiş yok.
- [İlk ekran turunda](evidence/screens-first.jsonl) 18 FAIL. Masaüstü scrollbar nedeniyle scrollWidth − clientWidth = −15 çıktı. 768, 1024 ve 1440’ta hiçbir elemanın sağ kenarı viewport’u geçmedi. Negatif değer boş alan olduğundan hata koşulu pozitif taşma olarak düzeltildi.
- [İlk axe](evidence/axe-first.jsonl) hedef ölçüsü ve [ilk lint](evidence/lint-first.txt) min/clamp uyarıları korundu. Matematik ifadeleri iki tarayıcıda CSS.supports ile denetlendi. Kopya testinde yerel dosya URL’si tarayıcıda engellendi. HTTP kullanıldı. Pasif açıklamada locator.tap yanlışlıkla bağlantı aradığından gerçek koordinata dokunuldu.
- Oturum, arama ve filtre etkileşiminin tamamı, gerçek telefon ve iOS, WebKit (eksik GTK4, Graphene, GLES ve diğer çalışma kütüphaneleri), mesajlar, bildirimler, kayıt, uzun basma, tam moderasyon, kişiye özel rozetler, üretim kurulum paneli ve canlı geri dönüş NOT RUN. 1.x ve 2.x sürümleri karıştırılmamalı. Kompakt mobil kapalıyken açma oku N/A.

[Komutlar](../tests/README.md) · [Görseller](../previews/) · [Sorun kaydı](BUG-REGISTER.md)
