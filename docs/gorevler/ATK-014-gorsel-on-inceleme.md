# ATK-014 · Görsel ön inceleme

[Durum, test sonucu ve PR](../GOREV-TAKIBI.md) · feat/gorsel-on-inceleme

## Kapsam

Kaynaklar — AtkasSaglikServer. Bağımlılıklar — 013.

[API sözleşmesini](../API-SOZLESMELERI.md) kontrol et. React ve servis tüketicisiyle birlikte ilgili Business, DTO ve kalıcılık değişikliklerini teslim et. Mevcut parsel yetkisini koru.

## Kabul senaryosu

Her gözlem için onay al. A yanıtını geciktirip B’ye geç. B’de sonuç görünmemeli. Sağlayıcı hatasını göster.

Önce bu senaryoyu tabanda kaydet. [Envanterdeki](../GELISTIRME-ENVANTERI.md) davranışı uyarla ve [kontrolleri](../TEST-PLANI.md) tekrarla. Sonuçları, kalan riskleri ve geri dönüş adımlarını PR açıklamasına yaz.
