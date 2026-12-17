# KUZGUN 2 · Sürüm adayı

17 Aralık 2026 • Fatih Kağan Tural • FreeFlarum

[Önce ve sonra](previews/karsilastir.png) · [34 saniyelik kayıt](previews/motion.webm) · [Araştırma](docs/research.md) · [Test raporu](docs/TEST-REPORT.md) · [Geri alma](docs/ROLLBACK.md)

Ana sayfada 390 px genişlikte ilk grup 103 px yukarı taşındı. Son widget ile footer arası 12 px. OBSIDIAN gri tonlarla rütbe ve etiketleri ayırt etmeyi kolaylaştırdığı için varsayılan. FOREST aynı düzeni kullanır. İki tema birlikte yüklenmez.

## Önizleme

Arşivi açıp bu dizinde aşağıdaki komutu çalıştırın. Tarayıcıda http://127.0.0.1:3000/ adresini açın.

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory preview
```

Bu salt okunur kopya, yerel Flarum 2.0.2’de sentetik verilerle oluşturulmuş 27 görünümün iki paletini içerir. XHTML, iç içe oluşturulmuş FoF bağlantılarının HTML ayrıştırıcısı tarafından parçalanmasını engeller. CSS hareketleri, duraklatma ve kaydedilen sayfalar arasındaki bağlantılar çalışır. Oturum ve düzenleme için sunucu içermez. Yerel Flarum testlerindeki işlemler [kanıt dizininde](docs/evidence).

## FreeFlarum denemesi

1. Görünüm sayfasındaki dört alanı, tema tercihlerini ve etkin eklentileri saklayın. Önce deneme forumu kullanın. Panele bu çalışmada müdahale edilmedi.
2. Önceden kullanılan KUZGUN 1.7, v6, JSON yükleyici ve yinelenen tema satırlarını çıkarın. Forumun ilgisiz özel kodlarını koruyun.
3. Custom Header alanına [tam header](install/custom-header.html), Custom Footer alanına [tam footer](install/custom-footer.html) içeriğini yapıştırın. Kendi alanları olan Custom CSS ve JS için bu yöntemde yeni kod eklemeyin. Tema JS dosyası boş.
4. Koyu görünüm ve renklendirilmemiş üst bar ile sınandı. FoF Categories kompakt mobil kapalı. [Envanter](docs/INVENTORY.md) ayarlarını karşılaştırın. Birincil ve ikincil renkleri zorunlu olarak değiştirmeniz gerekmez.
5. Oturumsuz yeni sekmede yükleme, Türkçe karakterler, kategori başlığı, son gönderi, profil, editör, mobil çekmece ve sağlayıcı atfını kontrol edin. [Çıkış kontrolü](docs/RELEASE-CHECKLIST.md).

FOREST için yalnız header yerine [Forest header](install/forest/custom-header.html) kullanılır. Sonraki salt CSS güncellemesinde değişecek [ilk satır](install/stylesheet.txt) SHA ve bütünlük değerini birlikte taşır. 1.7’den ilk geçişte iki tam HTML dosyası da gereklidir.

## CDN çalışmıyorsa

- Yalnız stil bağlantısı sorunluysa [bağlantısız header](install/local-header.html), [footer](install/custom-footer.html) ve [tam CSS](install/custom-css.txt) kullanın. Forest için [tam Forest CSS](install/forest/custom-css.txt).
- Görseller de engelleniyorsa [gömülü header](install/offline-header.html), [gömülü footer](install/offline-footer.html) ve aynı tam CSS kullanılabilir. Tarayıcıda dış istek olmadan sınandı. FreeFlarum alan boyutu, HTML temizliği, CSP ve LESS derleme davranışı panelde doğrulanmadı. Sınırları gevşetmeyin.
- Kök dizindeki eski custom dosyaları, live/theme.json ve install/live-css geçmiş içindir. Güncel kurulumda kullanmayın.

[Kaynak derleme ve testler](tests/README.md) · [Güvenlik sınırı](docs/SECURITY-TEST-REPORT.md) · [Değişiklikler](docs/CHANGELOG.md)
