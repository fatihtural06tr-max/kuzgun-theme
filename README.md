# KUZGUN — Türk Siber Teşkilatı | Unified Steel revizyonu

**15 Aralık 2026 · test adayı, üretime kurulmadı.** Flarum/FreeFlarum forum görünümü. Tek aktif kaynak `src/unified/`, tek dağıtım `dist/unified/`, tek kurulum `install/kuzgun-unified/` dizinidir. Eski V5/V6/V7 dosyaları tarihsel karşılaştırma için korunur; yeni kurulumla birleştirmeyin.

- [Kurulum ve geri dönüş](install/kuzgun-unified/README-INSTALL.md)
- [Revizyon ve aktarım notları](docs/STEEL-REVIZYON.md)
- `tests/layout-unified.py`: yerel sentetik düzen testi; test çalışınca `qa/` altında ekran görüntüleri oluşturur. Önceden üretilmiş 10 PNG, teslim ZIP'inde kalmıştır.

## Derleme ve yerel doğrulama

```sh
node scripts/unified.mjs build
node scripts/unified.mjs local
node tests/unified.mjs
python tests/layout-unified.py
```

Python testi Playwright ve Chromium gerektirir. GitHub Actions gerçek Mithril sentetik entegrasyon testini ayrıca çalıştıracak şekilde yapılandırıldı. Canlı Flarum kabulü tamamlanmadı. Sunucu yetkileri, özel içerik, ödeme/üyelik işlemleri, rütbe ataması, madalya, eklenti etkinleştirme ve güvenlik ayarları tema tarafından yönetilmez. Bu paket sunucu güvenlik denetimi veya üretim kabulü değildir.
