# KUZGUN REBORN 1.0

Standalone FreeFlarum installation, designed for Flarum 1.x dark mode. All previous theme source files are excluded from this branch snapshot. Only the existing emblem image is reused through a commit-pinned URL. Previous branches and history remain available for rollback.

## Kurulum
1. Mevcut Custom Header, Custom Footer, Custom CSS ve özel JavaScript'i yedekle.
2. Yönetim > Görünüm. Birincil #005B87, ikincil #111820, koyu mod açık, renkli header kapalı. Kullanıcıların ayrı aydınlık mod seçmesini sağlayan eklenti varsa tema test edilene dek devre dışı bırak.
3. custom-header.html → Custom Header; custom-footer.html → Custom Footer; custom-css.txt → Custom CSS. Her alanın eski içeriğini tamamen değiştir. Özel JS alanını boş bırak. Eski dış CSS/JS yükleyicileri veya ayrı tema eklentileri de kaldırılmalı.
4. Welcome Hero ile iki başlık görünüyorsa yerleşik Welcome Hero ayarını düzenle veya kapat. Forum adı/yerleşik logo korunur.
5. Önbellek temizle. Mobil ve masaüstünde test et.

## Hide Reply / Like / Login
FreeFlarum yönetiminde BBCode Hide Content (datlechin/flarum-bbcode-hide-content) ve Flarum Likes eklentilerini ara ve etkinleştir. Kullanılabilirliği ve editör düğmelerini kendi panelinde doğrula; tema kendisi eklenti kuramaz.
- [REPLY]gizli içerik[/REPLY]
- [LIKE]gizli içerik[/LIKE]
- [LOGIN]gizli içerik[/LOGIN]
Eklentinin sürümü destekliyorsa editör düğmeleriyle seçili metne otomatik BBCode eklenir. Aksi durumda manuel kod kullanılır. Bütün linklerin otomatik gizlenmesi ve birleşik OR koşulu bu pakette yoktur. Gizleme erişim kontrolü açısından ayrıca test edilmelidir; hassas veri saklamak için kullanma.

## Test matrisi (canlı test henüz yapılmadı)
- 360, 390, 768, 1024, 1440 px: yatay taşma, drawer, navbar, footer.
- Ana sayfa, kategori, konu, profil, arama, bildirim, giriş/kayıt, editör.
- Misafir / normal üye / moderatör: yetkiler ve native menüler.
- İki üye hesabı: yanıtla, beğen, geri al, yenile, gizli içeriğin HTML/API/önizleme/alıntıda sızmaması.
- Rütbe ve madalya eklentilerini kontrol et; önceki CSS'ye bağımlı görsel rütbeler otomatik aktarılmaz.
- Eski koda dönmek için dört ayarı yedekten geri yükle.

Kaynak referansı: https://github.com/flarum/framework/tree/1.x/framework/core/less
Hide extension: https://github.com/datlechin/flarum-bbcode-hide-content
Canlı ortamda çalıştığı veya eklentinin kurulduğu iddia edilmez.
