# ATK-005 · Toprak ön inceleme

[Durum, test sonucu ve PR](../GOREV-TAKIBI.md) · feat/toprak-on-inceleme

## Kapsam

Kaynaklar — Toprak8, Panel8, atkasOnDegerlendirme. Bağımlılıklar — —.

[API sözleşmesini](../API-SOZLESMELERI.md) kontrol et. React ve servis tüketicisiyle birlikte ilgili Business, DTO ve kalıcılık değişikliklerini teslim et. Mevcut parsel yetkisini koru.

## Kabul senaryosu

ECe, sulama ve ekim geçmişini sunucu puanından ayır. Tam ve eksik tahlil için ekran ile PDF tutarlı olmalı.

Önce bu senaryoyu tabanda kaydet. [Envanterdeki](../GELISTIRME-ENVANTERI.md) davranışı uyarla ve [kontrolleri](../TEST-PLANI.md) tekrarla. Sonuçları, kalan riskleri ve geri dönüş adımlarını PR açıklamasına yaz.
