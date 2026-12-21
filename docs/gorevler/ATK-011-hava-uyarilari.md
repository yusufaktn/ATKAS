# ATK-011 · Hava uyarıları

[Durum, test sonucu ve PR](../GOREV-TAKIBI.md) · feat/hava-uyarilari

## Kapsam

Kaynaklar — Pro9, logic9. Bağımlılıklar — —.

[API sözleşmesini](../API-SOZLESMELERI.md) kontrol et. React ve servis tüketicisiyle birlikte ilgili Business, DTO ve kalıcılık değişikliklerini teslim et. Mevcut parsel yetkisini koru.

## Kabul senaryosu

Güncel, eski, eksik ve erişilemeyen tahmini ayır. Kesintide harita ve kayıt çalışmalı.

Önce bu senaryoyu tabanda kaydet. [Envanterdeki](../GELISTIRME-ENVANTERI.md) davranışı uyarla ve [kontrolleri](../TEST-PLANI.md) tekrarla. Sonuçları, kalan riskleri ve geri dönüş adımlarını PR açıklamasına yaz.

## PR taslağı

**Hava uyarıları** · feat/hava-uyarilari · e319818 · geçici taban 196fb24

Mevcut iklim hizmetiyle yedi günlük düşük ve yüksek sıcaklık, yağış, rüzgâr, ET₀, nem ve fırtına uyarıları. Kullanıcı istediğinde konum sağlayıcıya gider.

Kaynak — PR #2, 25b77a8, Pro9, logic9. Hedef, #1 sonrasında güncel main. [Kontrol sonuçları](../TEST-PLANI.md) ile [teslim düzenini](../GIT-STRATEJISI.md) inceleyin.

| Kontrol | Sonuç |
|---|---|
| Yerel doğrulama | 4 Node testi geçti. İzole ortamda tsc --noEmit ve Vite build geçti. |
| Git farkı | 196fb24 ile karşılaştırıldı. git diff --check geçti. |
| Eksik kontroller | Bun ve .NET SDK bulunamadı. Tarayıcı etkileşimi ve gerçek API doğrulanmadı. |

Eski, eksik ve erişilemeyen veri ayrı durumlar. Canlı Open-Meteo yanıtı, saat dilimi ve API testleri doğrulanmadı. Uyarı eşikleri V10 referansından alındı.

**Geri dönüş** — Tahmin uç noktası ve bileşenini birlikte geri al. Geçmiş iklim hesabı değişmez.
