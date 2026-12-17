# Güven sınırları

|Varlık|Yetki ve risk|Kontrol, test, sahibi|
|---|---|---|
|Oturum|Üye, başka oturumun kullanılması|Flarum çerezi ve CSRF. Temada okuma yok. Yerel giriş, çıkış ve eksik doğrulama|
|Yönetim ve moderasyon|Yalnız açıkça izinli rol. Yanlış hedefe dokunma|Flarum politika katmanı. Menü erişimi ve kapalı etiket denendi, gerçek yönetim eylemi yok|
|Gizli metin|Koşulu sağlayan üye, yazar ve düzenleyici|Sunucu serileştiricisi, sentetik HTML, DOM, state ve post yanıtı. Editör erişimi ayrıca değerlendirilir|
|Profil ve mesajlar|Sahibi ve izinli izleyici. Yanlış ifşa|Sunucu görünürlük kuralları. Yalnız sentetik genel profil, özel mesaj NOT RUN|
|Kaynak ve kurulum|Repo yazarı ve panel yöneticisi. Yanlış sürüm veya betik|Ayrı dal, statik metin, gözden geçirme, SHA, geri alma. Repo sahibi|
|CDN ve tarayıcı|Değişmiş CSS, kesinti veya tür hatası|Tarayıcı SRI ve CORS. Yerel alternatif. Görseller SHA sabitli, SRI yok|
|Kayıtlar|Test sahibi. Çerez, anahtar veya kişisel veri|Sentetik kullanıcılar, oturum dökümü yok, gizli veri taraması. Test operatörü|

FreeFlarum sağlayıcı ağını ve çok kiracılı sunucuyu yönetir. Flarum ve eklentiler yetkilendirmeyi yapar. Tarayıcı yalnız sunumu kontrol eder.
