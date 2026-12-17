# Test sınırı

Yalnızca izole yerel Flarum 1.8.23, 127.0.0.1:9137. Sentetik üye Deniz, üye Bora, moderatör Ekin, kurulum için Yonetici ve misafir. Normal arayüz, /login, /logout, /api/forum, /api/posts, /api/discussions, /api/users, /api/tags, /api/notifications ve yerel statik dosyalar. Veri üretimi yalnız yerel kurulumda. Negatif testlerde en çok 100 uygulama isteği, tek tarayıcı işlemi, 20 dakika. Çıkış yerel adresle sınırlı. Gerçek veri, dış hedef, beklenmedik izin veya hizmet sorunu görülürse dur. Kanıtlarda oturum ve test parolası yok. Üretimde sadece oturumsuz sayfa gözlemi. Sunucu ürününde açık araması yapılmaz.

İkinci yerel uygulama 127.0.0.1:9138, Flarum 2.0.2, aynı sentetik roller, giriş ve yerel görsel akışlar. Sunucusuz kopya 127.0.0.1:3000 ve özel Cloud önizlemesi. CDN sürüm doğrulaması ayrı tarayıcıda yalnız yayımlanmış statik nesnelere normal GET. Test kimlik bilgileri pakette veya hizmet önizlemesinde yer almıyor.
