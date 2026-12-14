# KUZGUN — Türk Siber Teşkilatı

KUZGUN 5.3 STEEL, Flarum 2.0.2 / FreeFlarum için klasik forum arayüzü. XenForo esintili, özgün KUZGUN kimliği.

## Kurulum
- [Kurulum](docs/INSTALL.md)
- [Özel üstbilgi](install/custom-header.html)
- [Özel altbilgi](install/custom-footer.html)
- [Özel CSS](install/custom-css.txt)
- [Test listesi](docs/TEST.md)

## Dosyalar
- `src/css/` — temel görünüm, yerleşim, mobil düzenlemeler
- `src/js/` — Flarum başlangıç, gezinme/aktivite, gönderi/profil
- `src/html/` — banner, altbilgi
- `dist/` — CDN dağıtımı ve isteğe bağlı rank grafikleri
- `assets/manifest.json` — 22 görselin hedef isimleri; ikili dosyalar henüz yüklenmedi
- `diagnostics/` — harici yükleme testi

## Durum
Bu sürüm test adayıdır. Canlı forum, eklenti sürümleri ve CDN yüklemesi henüz doğrulanmadı. Deneysel zengin metin komutları ve eksik görsel varlıkları etkinleştirilmedi. Sunucu tarafı izinleri değiştirilmez. XenForo'nun tüm sunucu özelliklerinin Flarum'da mevcut olduğu iddia edilmez.

Dağıtım bağlantılarında sabit commit kullanın; eski üç özel alanın yedeğini koruyun.

## 5.3 STEEL
Daha açık çelik/lacivert renk sistemi, kompakt mobil kartlar, aktivite sekmeleri, widget bütünlüğü ve üye kartı kapatma kontrolü. Rank modülü gerçek grup/rütbe isimlerinden en yüksek yönetim ve üyelik rütbelerini seçer. İkili görsellerin yüklenmesi ve canlı test bekleniyor. 

## V6 Classic — RC1 (test candidate)
- [V6 release notes and blockers](docs/V6-RELEASE-CANDIDATE.md)
- [V6 custom header](install/v6/custom-header.html)
- [V6 custom footer](install/v6/custom-footer.html)
- [Asset manifest](assets/manifest.json)
- Upload the approved archive `KUZGUN_ASSETS_22.zip` at repository root to trigger validated asset import. Verify import before final release.
