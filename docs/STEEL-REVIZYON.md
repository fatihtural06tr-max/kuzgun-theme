# Unified Steel — GitHub aktarım notları

Bu dal, düzeltilmiş 15 Aralık ZIP'inin dayandığı e94f100557fc6048c68c4850b79ec4613e86a216 commit'inden oluşturulmuştur. Güncel main üzerine yazılmadı. Tema kaynakları, derlenmiş CSS ve JS, üç kurulum dosyası, manifest ve test kodu ZIP'teki Git blob özetleriyle doğrulandı. 44 özgün/optimize grafik depo geçmişinden korunmuştur; 10 yerel test ekran görüntüsü ve ayrıntılı orijinal revizyon raporu ZIP'te kalmıştır. Bu doküman aktarım için kısaltılmıştır.

- Çelik-lacivert renk paleti, birleşik forum satırları, native Post-side, mobil gezinme, profil/editör/ayarlar, rütbe seçimi, aktivite veri kontrolleri ve tek derleme/kurulum hattı.
- Önceki yerel doğrulamada build, JavaScript sözdizimi, birim testleri ve 40 sentetik düzen kombinasyonu geçti. Bunlar canlı Flarum işlemleri değildir.
- Gerçek Mithril bağımlılıkları yerelde mevcut değildi; canlı forum, gerçek eklenti sürümleri, yetkiler ve CDN erişimi doğrulanmadı.
- Sunucu rütbe ve birim grup ID'leri doğrulanmadan eşleme eklenmez. Madalya kazanma, üyelik ve güvenlik politikaları tema tarafından uygulanmaz.
- Eski üç workflow arşivlendi. Aktif unified workflow dağıtım yapmaz; sonuçları ayrıca kontrol edilmelidir.

## Yayın öncesi kabul

1. Test forumunda mobil ve masaüstü kategori, konu, yanıt, profil, editör, arama, bildirimler ve geri düğmesi.
2. Misafir, üye, moderatör; özel/gizli içerik, üye dizini, özel mesaj ve eklenti izinleri. Yetkisiz erişim olmamalı.
3. Taslak, alıntı, zengin metin, yükleme, moderasyon ve gerçek sohbet. Biyografi, imza, kapak, yaş ve CAPTCHA sınırları sunucu/eklenti ayarlarıyla doğrulanmalı.
4. CDN ve CSP, ekran okuyucu, yakınlaştırma, Android/iOS, performans ve geri dönüş yedeği.
