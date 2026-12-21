# ATK-004 · CBS sınır doğrulama

[Durum, test sonucu ve PR](../GOREV-TAKIBI.md) · feat/cbs-dogrulama

## Kapsam

Kaynaklar — AtkasCbsServer, Maps9, TarlaHaritasi. Bağımlılıklar — —.

[API sözleşmesini](../API-SOZLESMELERI.md) kontrol et. React ve servis tüketicisiyle birlikte ilgili Business, DTO ve kalıcılık değişikliklerini teslim et. Mevcut parsel yetkisini koru.

## Kabul senaryosu

İç, dış ve kendini kesen poligonu dene. Katman eksikken çizim çalışır, doğrulama verilmez. Sunucu kayıtta yeniden doğrular.

Önce bu senaryoyu tabanda kaydet. [Envanterdeki](../GELISTIRME-ENVANTERI.md) davranışı uyarla ve [kontrolleri](../TEST-PLANI.md) tekrarla. Sonuçları, kalan riskleri ve geri dönüş adımlarını PR açıklamasına yaz.

## PR taslağı

**CBS sınır doğrulama** · feat/cbs-dogrulama · cbcf051 · geçici taban 196fb24

POST /api/cbs/dogrula ile çizim durumunu göster. Parsel kaydında aynı denetimi uygula. NetTopologySuite ve xUnit için dotnet restore gerekir.

Kaynak — PR #2, 25b77a8, AtkasCbsServer, Maps9, TarlaHaritasi. Hedef, #1 sonrasında güncel main. [Kontrol sonuçları](../TEST-PLANI.md) ile [teslim düzenini](../GIT-STRATEJISI.md) inceleyin.

| Kontrol | Sonuç |
|---|---|
| Yerel doğrulama | 4 Node testi geçti. İzole ortamda tsc --noEmit ve Vite build geçti. |
| Git farkı | 196fb24 ile karşılaştırıldı. git diff --check geçti. |
| Eksik kontroller | Bun ve .NET SDK bulunamadı. Tarayıcı etkileşimi ve gerçek API doğrulanmadı. |

Gerçek sınır ve lisans sağlanmadı. Katman kurulumu için dalın docs/CBS.md belgesini kullan. Birden çok Feature içeren veri önceden tek geometri olmalı. API ve geometri testleri bekliyor.

**Geri dönüş** — Cbs__SinirDosyasi ayarını kaldırıp yeniden başlat. Gerekirse dalı geri al. Şema değişmez.
