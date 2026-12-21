# ATK-004 · CBS sınır doğrulama

[Durum, test sonucu ve PR](../GOREV-TAKIBI.md) · feat/cbs-dogrulama

## Kapsam

Kaynaklar — AtkasCbsServer, Maps9, TarlaHaritasi. Bağımlılıklar — —.

[API sözleşmesini](../API-SOZLESMELERI.md) kontrol et. React ve servis tüketicisiyle birlikte ilgili Business, DTO ve kalıcılık değişikliklerini teslim et. Mevcut parsel yetkisini koru.

## Kabul senaryosu

İç, dış ve kendini kesen poligonu dene. Katman eksikken çizim çalışır, doğrulama verilmez. Sunucu kayıtta yeniden doğrular.

Önce bu senaryoyu tabanda kaydet. [Envanterdeki](../GELISTIRME-ENVANTERI.md) davranışı uyarla ve [kontrolleri](../TEST-PLANI.md) tekrarla. Sonuçları, kalan riskleri ve geri dönüş adımlarını PR açıklamasına yaz.
