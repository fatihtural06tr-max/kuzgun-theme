# Yerel performans

Chromium, yerel PHP sunucusu, tek koşu. İstek sayısı resource timing girdileri, yükleme loadEventEnd (ms). Deterministik görünümde hareket azaltıldı. Paralel kontroller süreleri etkileyebilir.

|Genişlik|Sürüm|ms|İstek|CLS|
|---|---|---:|---:|---:|
|390|1.7|588|13|0|
|390|Obsidian|540|14|0|
|390|Forest|660|14|0|
|1440|1.7|494|13|0,00478|
|1440|Obsidian|642|14|0,00333|
|1440|Forest|1225|14|0,00333|

CSS 22.515 → 20.418 bayt. Aynı işlev için dolgu yapılmadı. Ek istek SVG. Şeffaf logo 65.806 bayt, önceki 54.480 bayt. Animasyonlu ana sayfada 4× CPU yavaşlatma, DPR 2, 120 kaydırma karesi 2.330 ms. Kare aralığı p95 22,9 ms, JS heap anlık yaklaşık 14,5 MB. Bu ölçüm gerçek GPU veya Android testi değildir. Lighthouse, gerçek cihaz, uzun süreli bellek ve ağır yük karşılaştırması NOT RUN. [Ham kayıt](evidence/extra.txt).
