# Sorun kaydı

Yerel ölçümler için [test raporu](TEST-REPORT.md) ve [envanter](INVENTORY.md). İlk ve son görünümler [karşılaştırmada](../previews/karsilastir.png).

|ID ve tekrar|Bulgu ve neden|Değişiklik ve tekrar sonucu|
|---|---|---|
|001 Ana sayfayı 10 sn izle|Eski -1 katman çalışıyor, fark az, tek neden belirsiz|0 katmanı, 1 içerik, 10 s hareket. Video ve piksel farkı PASS|
|002 İlk kare ve 24 s|Eski animasyonun başlangıç ve bitişinde opacity 0|İlk slogan varsayılan, tek 24 s çizelge, sabit grid. 66 örnek PASS|
|003 Ana grup başlığı|Eski background-position geçişinin algılanması belirsiz|9 s transform, metin üstte. Fark ölçüldü|
|004 Alt gruba dokun|Satır içi renk ve hover sınıfı. Canlıda yapışma tekrarlanamadı|Fon sabit, yalnız fine pointer hover. Touch rotaları PASS, cihaz NOT RUN|
|005 Başlık, boşluk ve profili dene|FoF tüm satırı ve alt linkleri iç içe oluşturuyor|Hit alanı sınırlandı. Chromium ve Firefox PASS. Anlamsal iç içelik sürüyor|
|006 Son konu rengi|FoF varsayılan #0d0d0d. Canlı 1.7 zaten açık renk|İki palette gövdeyle ölçüldü. PASS|
|007 Alt logo|Özgün bitmap zemin içeriyor, blend alfa üretmiyor|Bölgesel maske ve RGBA. Açık/koyu kontrol|
|008 Son widget|İki katmanlı padding ve uzun menü|12 px aralık, logo 55 px, toplam 316 px. Ana sayfa PASS, kısa sayfada min-height korundu|
|009 Karşılama|Gerçek WelcomeHero tekrar göründü|Sadece CategoriesPage ve IndexPage içindeki WelcomeHero gizli. Konu başlığı korunuyor|
|010 Güncelleme|Değişken dal adresi aynı URL’yi kullanıyor|Commit SHA ve SRI, yerel geri dönüş. Panel NOT RUN|
|011 Profil ve widget|1.x ve 2.x sayfa yerleşimleri farklı|2.x ekranları ve yerel editör denendi, özel madalya ve bildirim NOT RUN|
|012 İçerik gizleme|Like sonrası metin hemen değişmedi|Yenilemede beklenen sonuç. Yerel eklenti davranışı açık, CSS erişim kararı vermiyor|
