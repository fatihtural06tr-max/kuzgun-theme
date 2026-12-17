# Güvenlik incelemesi · 17 Aralık 2026

[Kapsam](SECURITY.md) · [Tehdit modeli](THREAT-MODEL.md) · [Test komutları](../tests/README.md). 695708b ve 2bf0df9 ile üretilen statik temada, incelenen kapsamda yapılan testlerde kritik veya yüksek dereceli bir tema bulgusu saptanmadı. Üretim eklentileri ve sunucu için onay verilemez.

## Bulgular

|ID, sınıf ve düzey|Beklenen, gözlem ve kök neden|Düzeltme, tekrar, kalan risk ve sorumlu|
|---|---|---|
|SEC-01 İçerik durumu • orta|Yerel 1.8.23, Hide Content 0.1.6. B üyesi beğenince ve geri alınca mevcut gönderi anında güncellenmedi. Render durumu eski kaldı.|Açık. İki yönde yenilemede doğru. Sunucu eklentisi ve istemci senkronizasyonu. Tema commit’i uygulanamaz. Hassas bilgi için kullanmayın.|
|SEC-02 Düzenleme sınırı • bilgi|Düzenlemeye yetkili moderatörde görsel kilit ile düzenlenebilir kaynak farklı. İlk beklenti tüm üyeleri aynı saydı. canEdit ve grup izni doğrulandı.|Tekrarda normal üyeden ayrıştırıldı. Yetki modelinin doğal sonucu. Rol izinlerini forum sahibi gözden geçirmeli. CSS bunu sınırlayamaz.|
|SEC-03 Tedarik • düşük|Dal URL’si içerik değişse de aynı kalıyordu. Eski sürüm riski.|695708b sabit CSS ve kurulumda SHA-384. İki dosya 200 text/css, CORS *, gerçek bayt eşitliği. Yanlış hash ve MIME uygulamaya alınmadı. CDN kesintisinde yerel kurulum gerekli.|
|SEC-04 Bağımlılıklar • orta|Yerel 1.x Composer audit, Carbon için iki orta, Flysystem için bir düşük bildirim üst proje tarafından istisnaya alınmış. Doctrine Cache ve Swiftmailer terk edilmiş.|Açık, dağıtılan temanın bağımlılığı yok. Çekirdek sağlayıcısının desteklediği güncel sürüm değerlendirilmeli. 2.x yerel çözümlemede güvenlik bildirimi çıkmadı. Canlı sürüme çıkarım yapılamaz.|

## Sentetik kontroller

İlk rol turunda 33 kontrolden 4 beklenmeyen sonuç vardı. B üyesi beğenisi ve üç yetkili düzenleyici kontrolü ayrıştırıldı. Son turda 35 denetimden 33 PASS ve 2 FAIL. Misafir, yazar A, üye B, moderatör oturumlarında HTML, normal istemci durumu, DOM, API ve zararsız Türkçe metin kontrol edildi. Misafirde üç işaret de yoktu. B giriş işaretini gördü. Kapalı etiket için dört rolde 404. Eksik doğrulamalı boş istekler HTTP 400, bu tek başına CSRF mekanizmasını kanıtlamaz. Üç oturumdan çıkışta işaretler görünmedi. Beğeni sonrası yenileme başarılı, açık sayfanın anlık değişmesi başarısız. Yanıta bağlı kilit açılması, arama, önizleme, alıntı, editör kısayolları, kayıt, farklı yetkisiz yönetim işlemleri ve tüm moderasyon politikaları NOT RUN. 0.1.6 kaynağında REPLY için gönderiye verilen referans dikkate alınıyor. Herhangi bir genel yanıtın yeteceği varsayılmamalı.

## Statik denetim

Kurulum HTML’inde script, satır içi olay, cookie, token, izleyici, DOM yazma ve uzak JS yok. CSS @import ve url() içermiyor. SVG başlık ve iki path içerir. Ek CI açılmadı, bu dalda GitHub Actions yok. SRI kurulum satırına aittir. detect-secrets 1.5.0 ilk taramada dört SRI ve bir Git SHA işaretledi. Bunlar yayımlanmış bütünlük değerleri. npm audit test araçlarında sıfır bildirim döndürdü. Flarum, PHP ve eklentiler ürün teslimine dahil edilmedi. Test araçları ve sağlanan özel HTML aynı güven sınırında değildir.

Yüklenen tek harici kök https://cdn.jsdelivr.net/gh/fatihtural06tr-max/kuzgun-theme@ olup 2bf0df9c340cd56e7b32cb82c7fb8d3ad4c8fc26/assets/identity/ altında emblem.webp, bayrak.svg, wordmark.webp ve 695708b5c5067e35a52724b39fc3e0ac4ed2f2ef/live/ altında theme.css veya forest.css kullanılır. Instagram bağlantısı yalnız tıklamayla https://www.instagram.com/siberkuzgun/ adresine açılır, noopener noreferrer kullanır. Forumun kendi betikleri bu listenin dışındadır. Sağlayıcı desteği https://support.freeflarum.com/ ve eklenti kaynağı https://github.com/datlechin/flarum-bbcode-hide-content üzerinden sürüm teyit edilmelidir. Hassas raporlar kamuya açık başlığa eklenmemeli.
