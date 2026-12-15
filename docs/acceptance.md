# KUZGUN kabul kaydı · 15 Aralık 2026

**Karar — Staging gerekli.** Forum yöneticisi oturumu ve yetkili test sunucusu yok. Üretimde değişiklik yapılmadı. Kaynak `77d63fefe46653f4b89a57606098e32965b5317a`. Bu belgedeki yerel sonuçlar sunucu kabulü sağlamaz.

## Ortam

Herkese açık FreeFlarum sayfaları ve sunulan forum.js 0c31fc6d, forum-tr.js 3a408f23, forum.css c9d29262 ve gerekli modüller incelendi. [Flarum v2.0.2 kaynak kodu](https://github.com/flarum/framework/tree/75545429d88113c3bf47b4d5245638b1909714e3/framework/core/js/src) karşılaştırma referansı. Kurulu sunucu sürümü bilinmiyor. Satıcı istemcisi yerelde kendi Mithril bileşenlerini bağladı. Oturum, konu ve yazar örnekleri sentetik, tüm API işlemleri yerel. Bu tekrar ile [bağımsız CI testi](../tests/replay/README.md) ayrı çalışmalardır.

Chromium 156, Firefox 153, WebKit 26.5 ile ana sayfa, kategori, tüm konular, konu, profil ve ayarlar 320, 360, 390, 412, 768, 1024, 1280, 1440 CSS px boyutlarında ölçüldü. Toplam 144 düzen ölçümünde belge genişliği, görünen üst düğmelerin birbirine çarpması, tek mobil menü ve ana sayfa etkinlik satırı kontrol edildi. Bunlar 144 uçtan uca kullanıcı işlemi değildir. Chromium JPEG'leri teslim arşivinde. İlk 3,2 saniyelik yerel yükleme süresi sınırı paralel koşuda aşıldı. Zaman aşımı 16 saniyeye çıkarıldı. Performans hedefleri LCP 2,5 sn, INP 200 ms, CLS 0,1. P75 saha ölçümü yok.

| Senaryo | Yerel sonuç | Açık kalan kabul |
|---|---|---|
| F01–03 | Misafirde giriş ve arama açıldı. Üye olarak profil ve ayarlar açıldı. Oturum değişiminde eski satır silindi. | İzole ağ Turnstile yüklemesini engelledi. Giriş/kayıt, kurtarma, şifre, e-posta, 2FA ve sunucu oturumu açık. |
| F04–06 | Dört etkinlik sekmesi, alt kategori, başlık menüsü, konu, geri. /all, latest, newest GET 200. | Canlı sticky içeriği, boş/dolu tüm izin grupları, daha fazla yükle, kategori filtresi ve konum geri yükleme. |
| F07–09 | Yeni konu ve yanıt editörü açıldı, etiket seçici ve kaynak textarea görüldü. 14/15/120/121 sayaçları doğru, giriş korunuyor. | Gönderme, tek yazma, taslak, yükleme, tepki, takip ve rich text uçtan uca denenmedi. |
| F10–11 | MagicBB bayrakları görünür, özgün araçlar korunuyor. Ek bir kilit mekanizması yok. | Sunucu gizliliği, alıntı ve önizleme, anket oylaması ve sonuç yetkisi. |
| F12–13 | Profil, biyografi, gönderi, mobil menü ve sekmeler açıldı. | Kapak yükleme, hover kartı klavye testi, çoklu rütbe ve madalya hesabı. |
| F14–15 | ChatFullPage için tema katmanları kapalı ve gerçek çeviri anahtarları mevcut. | Özel ileti, Byōbu, sohbet, tekrar uyarısı, gerçek klavye ve kanallar. |
| F16–18 | Bildirim boş durumu, tercih tablosu, arama girişi ve kapatma kontrolleri görüldü. | Bildirim yazma, özel sonuçlar, mod/admin ve üye izinleri. |
| F19 | Kilitli politika, yedi AND rütbesi, 18+8 madalya, 44 etiket ve sahte grup testi geçti. 22 orijinal ve 22 türev okundu. | Atama, geri alma ve metrikler uygulanmadı. |
| F20–21 | Üç motor, sekiz genişlik, hareketi duraklatma, azaltılmış hareket ve 320 × 448 daraltılmış görünüm. | Gerçek Android/iOS, ekran okuyucu, 200% yakınlaştırma ve kapsamlı WCAG denetimi eksik. |
| F22 | Yerel 403/404/429/500, bozuk JSON, offline ve gecikmiş hesap değişiminde eski içerik yok. SRI hatasında kategori ve konu açıldı. | Gerçek ağ geçişleri ve sağlayıcı hız sınırı. |
| F23 | Chromium dokunma ile merkez isabeti, kategori → konu → yanıt, ayrı temiz sayfada profil → ayarlar → geri → ana sayfa. | Tek kesintisiz kayıt akışı açık. [Boyut dinleyicisi artışı](bug-audit.md) sürüyor. |
| F24 | Altı sayfada 48 görüntü ve ek pencere kayıtları. [Araştırma kapsamı](design-evidence.md). | Özel sayfalar ve tüm özellikler için istenen kaynak sayıları tamamlanmadı. |
| F25 | CSS ve JS CDN üzerinden 200, CORS *, bayt eşitliği. Her kurulum alanı ile manifest birlikte değiştirildiğinde doğrulayıcı reddetti. | Gerçek yönetim yedeği, kaydetme, önbellek temizliği ve canlı geri dönüş sınanmadı. |

## Entegrasyon ve sağlayıcı sınırları

Aşağıdaki gruplar genel istemci paketindeki modül kayıtlarına veya forum niteliklerine dayanır. Tüm paket sürümleri ve sunucudaki aktiflik durumu yönetim doğrulaması bekliyor. [Tam istemci kimlik listesi](client-extensions.txt).

| Modül | Rota, denetim ve görünüm | Sınır ve davranış |
|---|---|---|
| fof-categories, flarum-tags, fof-follow-tags | defaultRoute /categories, router categories → /, tags → /tags, tag → /t/:tags, TagCategory, canAddToDiscussion | Gerçek ağaç korunur. 3 görünür ana grup var. 44 öneri oluşturulmadı. |
| flarum-sticky, huseyinfiliz-stickiest, fof-forum-widgets-core, linkrobins-html-widget, istatistik, çevrimiçi ve sıcak konular | FofWidgets-Widget ve native izinler | HTML widget içeriği değiştirilmedi. Tekrarlanan özel widget yönetimden kontrol edilmeli. |
| Çekirdek liste ve arama | /all, /d/:id, GET /api/discussions, Search-input | latest son mesaj, newest yeni konu, top yorum sayısı. Yanıtsız ilk 20 düşük sayılı adaydan commentCount=1 seçer. En fazla beş sonuç. Özel liste önbelleği yok. |
| flarum-likes, mentions, gamification, best-answer, polls, bookmarks, share-social, discussion-views | Post-actions, canReply, canViewList, canStartPolls | İzin ve mutasyon özgün bileşende. Oy ve beğeni birleştirilmedi. |
| fof-rich-text, discussion-templates, drafts, upload, forumaker-magicbb | Composer, TextEditor, bb_hide_reply ve bb_hide_like doğru | Kaynak ve Tiptap ayrı. Başlık 15–120 rehber. Sunucu doğrulaması bilinmiyor. |
| fof-user-directory, badges, user-bio, signature, profile-cover, ianm-follow-users | /users için izin, /u/:username, UserHero | Misafirde dizin izni kapalı. Kapak ayarı 2048, biyografi 500/4 görünüyor. 200/5, imza ve konum hedefleri uygulanmadı. |
| ramon-chat, fof-byobu | /chat, /chat/c/:id, canUseChat, ChatComposer | Sohbet alt sınırı 5. Byōbu yalnız modül izi. Ayrı Messages rotası doğrulanmadı. |
| flarum-flags, approval, audit, suspend, moderator-notes, warnings, split, move-posts, merge-discussions | /flags ve canViewFlags, yönetim yerel | Yetki taklidi yok. Onay, kilit, geri alma, loglar staging gerektirir. |
| ianm-twofactor, fof-anti-spam, pwned-passwords, flectar-turnstile | /settings, /u/:username/security, /notifications | Kurulum, yaş kontrolü ve kurtarma kodu yönetimi değiştirilmedi. |

Üyelik koşulları [kaynak JSON](v7-progression-policy.json) ile aynı. Hak tanıyan tek merci sunucudur. Görünen üyelik grubu adı tam eşleşirse bir görsel çıkar. Varsayılan Üye grubuna Çaylak ataması yapılmaz. Yönetici otomatik olarak Baş Yönetici kabul edilmez. Diğer yönetim ve birim kimlikleri bilinmediğinden kapalıdır. Özel madalya grafikleri sağlanmadı. Puan motorları birleştirilmedi.

Genel /, /all ve konu yanıtlarında canonical görüldü. /robots.txt ve /sitemap.xml 404 döndü. FoF SEO tek otorite olarak korunmalı. Alan adı, Search Console, yeni schema, indeksleme ve özel sayfaların noindex denetimi ertelendi. Hukuk sayfalarının yayımlanması doğrulanmadı. Footer yalnız mevcut 5651 metnini korur. Veri sorumlusu, saklama, aktarım ve iletişim bilgileri sahibi ve hukuk danışmanı tarafından doğrulanmalı.
