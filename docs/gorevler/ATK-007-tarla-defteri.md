# ATK-007 · Tarla defteri

[Durum, test sonucu ve PR](../GOREV-TAKIBI.md) · feat/tarla-defteri

## Kapsam

Kaynaklar — AtkasDefterServer, AtkasEkonomiPaneli. Bağımlılıklar — —.

[API sözleşmesini](../API-SOZLESMELERI.md) kontrol et. React ve servis tüketicisiyle birlikte ilgili Business, DTO ve kalıcılık değişikliklerini teslim et. Mevcut parsel yetkisini koru.

## Kabul senaryosu

İki hesap ve iki sezonda gelir, gider ve hasadı doğrula. Ondalık tutarlar ve eşzamanlı eklemeler korunmalı. Bağlı kayıtta parsel silmeyi reddet.

Önce bu senaryoyu tabanda kaydet. [Envanterdeki](../GELISTIRME-ENVANTERI.md) davranışı uyarla ve [kontrolleri](../TEST-PLANI.md) tekrarla. Sonuçları, kalan riskleri ve geri dönüş adımlarını PR açıklamasına yaz.
