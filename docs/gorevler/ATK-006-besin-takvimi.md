# ATK-006 · Besin takvimi

[Durum, test sonucu ve PR](../GOREV-TAKIBI.md) · feat/besin-takvimi

## Kapsam

Kaynaklar — gubrelemeMotoru, BesinDongusuGrafigi. Bağımlılıklar — 005.

[API sözleşmesini](../API-SOZLESMELERI.md) kontrol et. React ve servis tüketicisiyle birlikte ilgili Business, DTO ve kalıcılık değişikliklerini teslim et. Mevcut parsel yetkisini koru.

## Kabul senaryosu

Gübre miktarını alan ve birimle doğrula. Eksik ölçümde kesin miktar sunma, mevcut önerileri koru.

Önce bu senaryoyu tabanda kaydet. [Envanterdeki](../GELISTIRME-ENVANTERI.md) davranışı uyarla ve [kontrolleri](../TEST-PLANI.md) tekrarla. Sonuçları, kalan riskleri ve geri dönüş adımlarını PR açıklamasına yaz.
