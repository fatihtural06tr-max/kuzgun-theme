# Tekrar çalıştırma

Çalışma dizini depo köküdür. Python 3.12, sistem Chromium /usr/bin/chromium ve Playwright Firefox kullanıldı. Yeni sanal ortamda aşağıdaki araçları kurun. Test bağımlılıkları forum kurulumuna eklenmez.

```sh
python -m pip install -r tests/requirements.txt
python -m playwright install firefox
npm install --prefix ../kg-tools --ignore-scripts --save-exact axe-core@4.10.3 css-tree@3.1.0
npm audit --prefix ../kg-tools
python tests/lint.py
NODE_PATH=../kg-tools/node_modules node tests/css.cjs
python tests/metrics.py
detect-secrets scan --all-files --exclude-files '(^|/)\.git/'
python3 -m http.server 3000 --bind 127.0.0.1 --directory preview
```

İkinci terminalde `python tests/fixture.py` iki motorda iki paleti, kontrolü ve gerçek yerel sayfa hedeflerini doğrular. `python tests/gallery.py` yerel sunucudan ölçüm görseli alır. Dosya URL’si yerine HTTP kullanın. `python tests/release.py` yalnız statik CDN dosyalarına erişir, tarayıcı JS kapalıdır. Negatif MIME/SRI ve kesinti senaryoları yerelde taklit edilir. Bu komut geri dönüş dosyalarını da yeniden üretir.

## Kaynak derleme

`python tests/build.py` temaları üretir. Kurulum parçaları için Git nesnelerine erişilebilen tam checkout’ta çalıştırın.

```sh
python tests/build.py 2bf0df9c340cd56e7b32cb82c7fb8d3ad4c8fc26 695708b5c5067e35a52724b39fc3e0ac4ed2f2ef
```

Yeni sürümde değişen stil veya görselleri önce ayrı commit edin. Sonra gerçek SHA’larla kurulum parçalarını üretin. Her iki CSS çıktısının derleme girdileriyle eşitliği doğrulanır. İlk commit’i kendi içinde referans göstermeyin.

## Yerel uygulama isteyen testler

Bunlar paketteki salt okunur önizlemeye karşı çalıştırılmaz. Yalnız izole sentetik Flarum kurulumunda, port 9138’de 2.x, 9137’de 1.x. [Sürümler ve kapsam](../docs/TEST-REPORT.md). Yüklenmiş forum, özel ayarlar, veritabanı ve test parolaları dağıtılmaz. Sayfa rotaları tests/visual.py içinde. Varsayılan /categories, tam masaüstü açık, kompakt mobil kapalı. Yerel testte CSS /theme.css ve üç görsel aynı sunucunun kökünden sunuldu. Oturum açılabilen makineyi dışarıya açmayın.

```sh
python tests/navigation.py
python tests/navigation.py firefox
python tests/visual.py obsidian forest
python tests/motion.py
python tests/extra.py
python tests/a11y.py ../kg-tools/node_modules/axe-core/axe.min.js
docker exec kg-stage composer audit --format=json
docker exec kg-stage php flarum info
docker exec kg-v2 php flarum info
```

Eski başlık ve alt bilgi ile eski CSS yerel sunucuya seçildikten sonra `python tests/visual.py old`. Testler 8 numaralı iki mesajlı konu ve Deniz adlı sentetik profil bekler. `python tests/snapshot.py ../scratch/v2 ../scratch/fa.txt` yerel sentetik 2.x ağacı ile Font Awesome Free 7.3.1 lisans metnini kullanarak XML görünümlerini üretir. Üretim verisini bu araca vermeyin.

Yerel rol turunda uygulanan komutlar aşağıdadır. JSON yalnız kişisel çalışma alanında tutulur. Hesaplar Deniz, Bora ve Ekin, sırasıyla yazar, diğer üye ve moderatör. 1.x testinin koşulları 9 numaralı sentetik tartışma, 11 numaralı gönderi, 12 numaralı kısıtlı etiket, işaretler KGL01, KGB02 ve KGR03. Test beğeniyi ekler ve geri alır. Gerçek hesap veya üretim verisi kullanmayın.

```sh
python tests/member.py ../scratch/flarum/members.json
python tests/roles.py ../scratch/flarum/members.json
```

Gizli alanlara ait ham yanıtların hiçbiri dağıtılmaz. Günlük yazan testlerde JSON satırlarının result değerini inceleyin. Yalnız işlem çıkış kodu başarı kanıtı değildir.
