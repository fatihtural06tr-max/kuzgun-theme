# Erişilebilirlik

390 ve 1440 px ana sayfada axe-core 4.10.3 ile WCAG 2 A/AA, 2.1 AA, 2.2 AA etiketleri tarandı. İlk turda her palette mobil 11, genişte 7 target-size uyarısı. Son kullanıcı adı 18 ve son başlık 19,5 px idi. 24 px satır ile tekrar [dört boş ihlal listesi](evidence/axe.jsonl) alındı. Tam klavye ve ekran okuyucu sertifikasyonu yapılmadı. Mobil footer linki 29 px, 44 px tercihinin altında. Pause 32 px.

Normal yüzeyde son konu kontrastı Obsidian 14,90 ve Forest 14,61. İkincil yazı 9,21 ve 8,78. Forest vurgu 7,47. #005B87 rozet üzerinde beyaz 7,38. [Hesaplar](evidence/metrics.txt) düz renk çiftlerini ölçer. Hareketli ışığın her pikseli, gerçek özel rütbeler, avatar renkleri, form hataları ve tüm eklenti durumları için garanti yok.

Odak, gerçek anchor, Tab/Enter ve Ctrl korunur. Görsel rotasyonda ekran okuyucuya yalnız ilk söz sunulur. CSS :has ile durdurma ve sistem hareket azaltma ilk sözü seçer. Durdurma oturumlar arasında saklanmaz. Kompakt modun kendi ağacı ve iç içe bağlantıların erişilebilir isimleri CSS ile yeniden yazılamaz. Sorun halinde ilgili hit kurallarını kaldırıp yerel davranışı geri alın.
