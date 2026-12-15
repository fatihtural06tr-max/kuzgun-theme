# KUZGUN — Tek kurulum paketi

**Test adayı. Önce ayrı test forumunda kullanın.** Üretim yönetim paneline erişim sağlanmadı, hiçbir değişiklik uygulanmadı. Forum kök URL'si `/`, ana sayfa FoF Categories varsayılmıştır.

## Test kurulumu (GitHub yayını gerektirmez)

1. FreeFlarum yönetim → Görünüm bölümünde **mevcut Custom Header, Custom Footer, Custom CSS** alanlarının tamamını özel olarak yedekleyin. Yedeği GitHub'a göndermeyin.
2. Bu dizindeki üç dosyayı bütünüyle ilgili alanlara yerleştirin:
   - Custom Header: `custom-header.html` (CSS gömülü, tek banner).
   - Custom Footer: `custom-footer.html` (footer, mobil gezinme kökü ve tek JavaScript).
   - Custom CSS: `custom-css.txt` (yalnız açıklama; eski CSS kalmasın).
3. Kaydedin ve Flarum önbelleğini temizleyin. Sunucu inline `<style>` veya `<script>` engellerse CSP'yi gevşetmeyin; aşağıdaki sabit revizyonlu CDN yöntemi gerekir.
4. Misafir, standart üye ve moderatör test hesaplarıyla `docs/STEEL-REVIZYON.md` kabul kontrolünü uygulayın. Onay olmadan canlı foruma geçmeyin.

Tema kodu bu üç dosyada gömülüdür; orijinal logo ve rank varlıkları ise önceki depo revizyonlarına sabitlenmiş CDN adreslerinden gelir. Bu adreslerin erişimi bu oturumda doğrulanamadı.

## GitHub + jsDelivr (sabit commit ve SRI)

Mevcut `fatihtural06tr-max/kuzgun-theme` deposunun geçmişini koruyun. Ayrı geliştirme dalı açın. ZIP içeriğini repo köküne yerleştirin; `.github/workflows/` altındaki eski üç tarihsel workflow'u kaldırın (bu pakette `docs/archive-workflows/` altında arşivlendi). `main`e doğrudan yazmayın. Önce derleyin ve yerel testleri çalıştırın:

```sh
node scripts/unified.mjs build
node scripts/unified.mjs local
node tests/unified.mjs
```

Değişiklikleri geliştirme dalında commit edip GitHub'a gönderin. **Gerçekten gönderilmiş** derleme commit'inin tam SHA'sını kullanın:

```sh
SHA=$(git rev-parse HEAD)
node scripts/unified.mjs release "$SHA"
node scripts/unified.mjs verify "$SHA"
```

Bu komut kurulum alanlarını o commit'in gerçek CSS/JS baytlarından ve SHA-384 SRI özetlerinden üretir. Eski görsel commit'leri Git geçmişinde bulunmalıdır. ZIP'te `.git` geçmişi yoktur; yeni boş depo oluşturulursa bu doğrulama geçmez. Dosyaları CDN'de gerçekten erişilebilir olduklarını kontrol ederek kullanın. Üretim için sahte veya `main` gibi değişken revizyon kullanılmamalıdır. Oluşturulan CDN kurulum dosyaları aynı üç alanı bütünüyle değiştirir; inline kurulumla birlikte kullanılmaz.

## Geri dönüş

Sorunda üç eski alanı aynı yedekten birlikte geri yükleyin, önbelleği temizleyin. Oturum, kategori ve konu açılışını tekrar kontrol edin. V6/V7 arşivlerini mevcut yedek yerine kullanmayın.
