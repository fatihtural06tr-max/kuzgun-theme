# KUZGUN • Birleşik forum görünümü

Bu dalın tek kurulum dizini [install/kuzgun-unified](install/kuzgun-unified/README-INSTALL.md). **Staging kabulü bekliyor.** [Test kapsamı](docs/acceptance.md) · [Görsel inceleme](docs/design-evidence.md) · [Güvenlik](docs/security-audit.md)

Kaynaklar `src/unified/`, üretilen dosyalar `dist/unified/`. Derleme için `node scripts/unified.mjs build`. Dağıtım alanları ilk iki dosyanın bulunduğu sabit Git revizyonunu kullanır. `node scripts/unified.mjs verify 77d63fefe46653f4b89a57606098e32965b5317a` komutu bu sürümün alanlarını o revizyondan yeniden hesaplar. Geliştirme ve test için [tekrar kılavuzu](tests/replay/README.md).

## Tarihsel notlar

Aşağıdaki eski dağıtım bilgileri ve kurulum talimatları arşivdir. Bu daldaki güncel pakete karıştırmayın.

---

# KUZGUN — Türk Siber Teşkilatı

KUZGUN V7 OBSIDIAN, Flarum 2.x / FreeFlarum için geliştirme dalı. V5.3 STEEL ve V6 kayıtları arşiv niteliğindedir. XenForo esintili, özgün KUZGUN kimliği.

## V7 OBSIDIAN 7.0.0 — sabit final kod paketi

**Kod geliştirme kapatıldı; canlı dağıtım kabulü henüz tamamlanmadı.** Güncel paket: [install/v7-final](install/v7-final/README.md). Doğrulanmış kaynak commit: `e84578071ccfc25618e45f6a6976a38ecb37338d`. [Final CI](https://github.com/fatihtural06tr-max/kuzgun-theme/actions/runs/49416008707): 81 statik/izole + 122 Chromium kontrolü başarılı. Üretim kurulumu, sunucu güvenliği ve gerçek kullanıcı izinleri doğrulanmadı. Eski kurulum dosyaları aşağıda arşiv olarak kalmaktadır; yeni dağıtım için kullanılmamalıdır.

## Eski kurulum (arşiv)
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
- `assets/manifest.json` — 22 orijinal görsel; V7 geliştirmesinde ayrıca optimize edilmiş dosyalar mevcut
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

### V6 RC1 asset integration
All 22 approved images imported and individually verified. V6 installer now points to distribution e17ae1f5a6fb300f2d57bc33a9c4818adc74b83c and immutable asset revision 55c030005a1d5ef385f17dfb1675202e44793403. Live forum testing and group assignments are still required.

## V7 OBSIDIAN — development / final release gate
- [SEO, topic tags and release acceptance](docs/V7-SEO-AND-TAGS.md)
- [44 proposed controlled topic tags](docs/v7-topic-tags.json)
- No interim deployment instructions until final acceptance. Server extension activation and browser validation remain outstanding.

### V7 RC3 security and quality
- [Defensive audit, hosting requirements and design research](docs/V7-SECURITY-AND-QUALITY.md)
- [Previous defect audit](docs/V7-BUG-AUDIT-RC2.md)
- [Extension integration](docs/V7-EXTENSION-INTEGRATION.md)
- Current development inputs: `dist/theme-v6.js` and `dist/theme-v6.css`. Earlier source and distribution versions are archival; do not use them to rebuild V7.
- `.github/workflows/v7-quality.yml` runs read-only security/regression checks and verifies an offline SRI release candidate. It never deploys.
- Installer remains held at previous pin pending hosting security and live acceptance.

## V7 RC9 — consolidated development checkpoint (release held)
- [RC9 technical report](docs/V7-RC9-CONSOLIDATED.md)
- [Final acceptance checklist and release blockers](docs/V7-FINAL-ACCEPTANCE.md)
- [Seven rank and 26 medal proposal](docs/v7-progression-policy.json) — not applied to production.
- [22 optimized static asset manifest](assets/optimized/manifest.json) — originals remain unchanged.
- [Verified RC9 CI run](https://github.com/fatihtural06tr-max/kuzgun-theme/actions/runs/49343019693): 46 static / isolated and 114 Chromium fixture checks passed; live backend validation remains open.
- The existing production installer is deliberately unchanged; no interim snippets. V7 development uses `dist/theme-v6.js` and `dist/theme-v6.css` despite historical filenames.
