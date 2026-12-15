# Savunma incelemesi · 15 Aralık 2026

Kapsam tarayıcı paketi, çevrimdışı sentetik oturumlar, herkese açık sayfaların normal GET yanıtları ve erişilebilir dal geçmişidir. Üretim hesabına girilmedi. Aktif sunucu taraması veya üretim yazma işlemi yapılmadı.

| Varlık ve kullanıcı | Güven sınırı ve beklenen denetim | İnceleme | Kalan risk |
|---|---|---|---|
| Hesap, e-posta, parola, 2FA, kurtarma | Tarayıcı ↔ sağlayıcı. Oturum, CSRF, hız sınırı, güvenli kurtarma | Tema kimlik bilgisi okumuyor. Guest akışında yerel giriş penceresi açıldı. | Çerez nitelikleri, kurtarma, Turnstile ve oturum iptali staging gerektirir. |
| Etkinlik, kısıtlı etiket, onaysız içerik | Ziyaretçi ↔ discussions API. Her nesnede sunucu izni | Yalnız aynı kökten mevcut ziyaretçi adına GET. Yönlendirme yok, no-store, tek etkin istek, 8,5 sn iptal. Hesap, kaldırma, ağ ve rota değişiminde eski sonuç kullanılmıyor. | Tarayıcı izni yeniden hesaplamaz. Sunucudaki kapsam veya yanıt önbelleği hatası yetkili test gerektirir. |
| Özel ileti, gizli BBCode ve notlar | Alıcı, yazar, moderatör ↔ API ve bildirimler | Özel endpoint çağrısı yok. Mesaj gövdesi, özel alan veya önizleme etkinliğe alınmıyor. | B hesabı, askıda kullanıcı, moderatör, yönetici, e-posta, arama, WebSocket ve önizleme matrisi açık. |
| Metin, bağlantı ve dosya | Kullanıcı girdisi ↔ DOM ve depolama | Mithril metin düğümleri. Profil için yerel tek segment, konu için pozitif ondalık kimlik. Etiket gibi yazılan başlık metin kaldı. | Formatter, aktif dosya, MIME, SVG, dosya erişimi ve depolama sağlayıcıya ait. |
| Rütbe, yetki, yönetim | Hesap ↔ grup ve yönetim API'si | Üyelik yalnız görünen gerçek grup adıyla. Ayrıcalıklı eşleme sadece doğrulanan 4 / Moderatör. İsimden yetki yok, atama ve ödül otomasyonu yok. | Diğer grup kimlikleri ve gizli faaliyet çıkarımı yöneticiden doğrulanmalı. |
| Git, CDN ve site ayarları | Bakımcı ↔ dağıtım | SHA-384 SRI, anonymous CORS, no-referrer. Üç alan ve değiştirilmiş manifest yeniden hesaplanarak reddedildi. GitHub Actions okuma yetkili, dağıtım yok. | Güvenilen SHA ayrı kanaldan doğrulanmalı. CDN kesintisi ve yönetim erişimi riskleri sürer. |

## Sürüm ve kaynaklar

- [ASVS 5.0.0](https://owasp.org/www-project-application-security-verification-standard/), [WSTG 4.2](https://owasp.org/www-project-web-security-testing-guide/), [Top 10 2025](https://owasp.org/Top10/2025/en/), [yetkilendirme](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html), [DOM](https://cheatsheetseries.owasp.org/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet.html), [dosya](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html). Kapsamlı uyumluluk sertifikası verilmedi.
- [Flarum duyurusu](https://github.com/flarum/framework/security/advisories/GHSA-55f2-h36g-96c3) 1.8.18 ve altı ile 2.0.0-beta.1–beta.6 için geçerli. Düzeltilen sürümler 1.8.19 ve 2.0.0-rc.1. [FoF Upload sürümleri](https://github.com/FriendsOfFlarum/upload/releases) 1.9.1 ve 2.0.1 ile enshrined/svg-sanitize ^1.0 gerektiriyor. Kurulu PHP, Composer kilidi ve paket sürümleri alınamadı. Sağlayıcı doğrulaması gerekiyor.
- GET / yanıtında HSTS, SAMEORIGIN ve nosniff görüldü. CSP gevşetilmedi. Test bağımlılıklarında npm audit eşleşmesi 0. Git taramasında 2 MB üstü, ikili, erişilemeyen nesneler ve diğer dallar kapsam dışı. Şüpheli anahtar bulunursa değeri yayımlamadan sahibine özel bildirim, iptal ve yenileme uygulanmalı.
