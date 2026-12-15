# KUZGUN kurulumu

**Önce ayrı bir FreeFlarum test forumunda doğrulayın.** Üretime kurulum yapılmadı. Yetkili test ortamı yoksa paketi bekletin. Bu görünüm alan adının kökünde, ana sayfası FoF Categories olan forum içindir.

1. Yönetim → Görünüm bölümündeki üç mevcut alanı, boş olanlar dahil, aynı tarihli özel bir yedeğe alın. GitHub’a yüklemeyin.
2. Test forumunda üç alanı bütünüyle değiştirin. Custom Header için [custom-header.html](custom-header.html), Custom Footer için [custom-footer.html](custom-footer.html), Custom CSS için [custom-css.txt](custom-css.txt) kullanın. CSS alanında yalnız açıklama kalır. JavaScript Footer üzerinden bir kez yüklenir. Ek kod bırakmayın.
3. Kaydedin, önbelleği temizleyin. Misafir ve test üyesiyle kategori → konu → yanıt → profil → ayarlar → geri akışını, oturum değişimini ve özel içerik izinlerini sınayın. Özellikle gerçek telefon klavyesini ve CDN engellendiğinde yerel bağlantıları kontrol edin. [Kabul kaydı](../../docs/acceptance.md) onaylanmadan canlıya taşımayın.

**Geri dönüş** için aynı yedekteki üç alanı birlikte geri koyun, önbelleği temizleyin ve yeniden giriş ile konu açılışını kontrol edin. Önceki canlı değerler yönetimden alınmadı. Eski başarısız paket yedek olarak kullanılmamalı.

Stil ve komut dosyası kaynağı `77d63fefe46653f4b89a57606098e32965b5317a`. Baytlar ve özetler [manifest.json](manifest.json) içinde. CDN adresini veya özeti tek başına değiştirmeyin.
