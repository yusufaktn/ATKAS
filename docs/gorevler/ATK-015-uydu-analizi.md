# ATK-015 · Uydu analizi

[Durum, test sonucu ve PR](../GOREV-TAKIBI.md) · feat/uydu-analizi

## Kapsam

Kaynaklar — AtkasUyduServer, AtkasUyduPaneli, atkas_uydu.py. Bağımlılıklar — 004, sağlayıcı kararı.

[API sözleşmesini](../API-SOZLESMELERI.md) kontrol et. React ve servis tüketicisiyle birlikte ilgili Business, DTO ve kalıcılık değişikliklerini teslim et. Mevcut parsel yetkisini koru.

## Kabul senaryosu

Alan, tarih, izin, zaman aşımı ve kesintiyi dene. Veri yoksa ölçüm üretme.

Önce bu senaryoyu tabanda kaydet. [Envanterdeki](../GELISTIRME-ENVANTERI.md) davranışı uyarla ve [kontrolleri](../TEST-PLANI.md) tekrarla. Sonuçları, kalan riskleri ve geri dönüş adımlarını PR açıklamasına yaz.
