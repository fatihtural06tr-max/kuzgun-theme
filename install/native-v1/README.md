# KUZGUN NATIVE V1

17.12.2026 — XenForo taklidi yerine Flarum'un doğal arayüzü. Önceki sürümler korunmuştur. Bu paket sadece üst kimlik, alt menü ve küçük CSS iyileştirmeleri içerir. Native konu listesi, profil, yanıtla, beğen, editör ve navigasyona müdahale etmez.

## FreeFlarum kurulum
1. Mevcut Custom Header, Custom Footer ve Custom CSS içeriklerini yedekle.
2. Appearance bölümünde önceki kodları tamamen değiştir: custom-header.html → Custom Header; custom-footer.html → Custom Footer; custom-css.txt → Custom CSS. Eski theme-v6.js/CSS ve diğer KUZGUN tema yükleyicilerini kaldır; varsa özel JS alanındaki eski KUZGUN kodunu temizle.
3. Flarum renk ayarları: primary #005B87; secondary #111820; koyu mod tercih ediliyorsa etkinleştir. Bunlar önerilen ayarlar, CSS tarafından zorlanmaz.
4. FreeFlarum önbelleğini temizle ve sayfayı yenile.

## Gizli içerik
Etkinleştir: https://siberkuzgun.freeflarum.com/admin#/extension/datlechin-bbcode-hide-content
Beğeniler (Flarum Likes) etkin olmalı. Eklenti: https://github.com/datlechin/flarum-bbcode-hide-content
Destek: https://support.freeflarum.com/d/561

Eklentinin toolbar düğmelerini içeren sürümü kuruluysa editörde ilgili düğmeler görünür. Metni seçerek ilgili gizleme düğmesini kullan. Eski sürümde BBCode elle yazılır:
- `[REPLY]İçerik[/REPLY]` — yanıt şartı
- `[LIKE]İçerik[/LIKE]` — beğeni şartı
- `[LOGIN]İçerik[/LOGIN]` — giriş şartı

Bu üç bağımsız yöntemdir. Yanıt VEYA beğeni tek ortak koşul olarak desteklendiği doğrulanmadı. Tüm bağlantılar otomatik gizlenmez. Tema gizli içeriği tarayıcı tarafında saklamaz veya otomatik yanıt/beğeni üretmez.

## Kabul testi (canlı ortamda henüz uygulanmadı)
- 360/390/768/1280 piksel: yatay taşma, üst ve alt menü.
- Misafir, normal üye, moderatör: giriş, profil, konu açma ve düzenleme.
- Native yanıt, beğen, menü, alıntı ve bildirimler.
- İki test hesabıyla REPLY ve LIKE ayrı ayrı; kilitliyken API/HTML/alıntı/önizleme sızıntısı kontrolü. Gizli etiketleri hassas veri koruması olarak kullanma.
- Sayfa yenileme, beğeniyi geri alma, yanıt silme davranışını doğrula.
- Hata halinde eski üç alanı yedekten geri yükle.

Bu paket canlı forum üzerinde test edilmedi; üretim onayı değildir. Eski rütbe ve madalya eklentilerinin native işlevleri korunur, önceki temaya özgü görsel katmanlar otomatik taşınmaz.
