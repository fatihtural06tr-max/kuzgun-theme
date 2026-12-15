# Bulgular ve düzeltme kanıtı

15 Aralık 2026 · İlk dal ucu `f9ab7e51b686bc61337a8b2ee7b329255aab8463`. Dağıtım kaynağı `77d63fefe46653f4b89a57606098e32965b5317a`.

| Öncelik | Tekrar ve kanıt | Uygulama ve sonuç |
|---|---|---|
| P0 Gezinti | 1000073868 çift üst şerit ve kayıp banner. Arşivdeki e845780 ile yerel dokunma testinde kategori → konu → yanıt açıldı. Üretimdeki tam kilit tekrarlanamadı. | Tek yerel başlık. Yalnız boş mobil kökte Mithril. Belge genelinde tıklama yakalama, save, kart veya uyarı değişikliği yok. Gerçek istemci ve sentetik veride dokunma geçti. Canlı kök neden açık. |
| P0 Etkinlik | Eski kodda tek konu varken boş vitrin gözlendi. İlk geliştirme testinde ana listeye anahtarlı bir bileşen eklemek Mithril fragment hatası verdi. | Oturuma ait GET, açıkça gizli/özel/onaysız kayıtların ek filtresi, değişmeyen kapsayıcı, içinde hesap anahtarı. Gecikmiş cevap, hesap değişimi, hata, 4 sekme ve gerçek başlık bağlantısı yerelde sınandı. Sunucu yetkileri henüz sınanmadı. |
| P1 Başlık | İki yerel aksiyonun pozisyonlu üst öğesi içinde başlık 320 px’te 0 px oldu. | İki düğme için alan ayrıldı. Aynı Chromium düzeninde başlık 121 px, 390 dokunma testinde 206 × 48 px. Menü açıldı. |
| P1 Editör | Sabit 350 px ve taşan araçlar ile 320 × 448 denemesinde textarea yüksekliği sıfıra indi. | Native updateHeight korunuyor. Görsel viewport sınırı ve yatay araçlar ile 290 × 212,75 px alan. 121. karakter duruyor. Gerçek IME ve kayıt açık. |
| P1 Tekrarlı rota | FoF Categories modülünde Category.oninit her örnekte anonim window.resize bağlıyor. onremove yalnız fare olaylarını kaldırıyor. Temasız 20 dönüşte 61 → 661. | Geçiş sırasında etkinlik satırını erken kaldırmak ek kategori oluşumlarına yol açtı. Kapsayıcıyı sabit tuttuktan sonra ara ölçüm 91 → 1111 yerine 91 → 691 oldu. Temasız ve son varyantta artış aynı, 600. Geri kalan büyüme açık. Sağlayıcı kategori bileşeninde aynı işlev referansıyla dinleyiciyi kaldırmalı. |
| P1 Profil ve tablo | 1000073883–85 dar biyografi, E-posta kırılması ve yüksek menü. | Profilde doğal satır, sağdaki kolonlar telefonda 56 px, açık menü en fazla 72dvh. 320/390 ekranları kontrol edildi. |
| P2 Görüntüleyenler | Yetkili genel yanıtta 3 ayrı discussionview kaydı, 2 farklı kullanıcı ilişkisi gözlendi. michaelbelgium-discussion-views latestViews listesini olay başına dolaşıyor. | Tekil kullanıcı sayısı hesaplanmadı. canViewList kuralı ve olay geçmişi korundu. |
| P2 Sohbet | 1000073886 ve forum-tr.js içinde İngilizce anahtarlar. | Çeviriciye Türkçe karşılıklar eklendi. İçerik metni taranmıyor. Tekrarlayan 5 karakter hatası tekrarlanamadı. Kural ve yerel uyarılar korunuyor. |

## Kaynak ayrımı

Eski dist/theme-v6.css içindeki banner, kategori, widget, V5 gezinme, V6 kabuk ve OBSIDIAN katmanları aynı seçicileri tekrar değiştiriyor. dist/theme-v6.js kayıt, etkinlik, kullanıcı kartı, arama, editör, rozet ve gözlemci modüllerini bir arada çalıştırıyordu. Ana dosyaların adları tarihsel. Eski src/css, src/html, src/js, dist/theme*, dist/ranks*, install/v6, install/v7-final ve Classic Flow yaması yeni derlemeye girmez. Eski CI çıktısı bu teslimin kaynağı değildir.

Genel sayfada Ek C başlık ve footer işaretleri, CSS'de Ek B'den kalma seçiciler görüldü. Yönetimde kayıtlı tam alanlar ve önbelleğin durumu bilinmiyor. 1000073871–74 görsellerinde bağlantı ve düz altbilgi, 3877–79'da parçalı listeler, 3880–82'de konu ve cevap aralıkları incelendi. Özel görüntüler ve canlı JSON depoya eklenmedi.
