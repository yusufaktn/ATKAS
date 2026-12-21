# ATK-005 · Toprak ön inceleme

[Durum, test sonucu ve PR](../GOREV-TAKIBI.md) · feat/toprak-on-inceleme

## Kapsam

Kaynaklar — Toprak8, Panel8, atkasOnDegerlendirme. Bağımlılıklar — —.

[API sözleşmesini](../API-SOZLESMELERI.md) kontrol et. React ve servis tüketicisiyle birlikte ilgili Business, DTO ve kalıcılık değişikliklerini teslim et. Mevcut parsel yetkisini koru.

## Kabul senaryosu

ECe, sulama ve ekim geçmişini sunucu puanından ayır. Tam ve eksik tahlil için ekran ile PDF tutarlı olmalı.

Önce bu senaryoyu tabanda kaydet. [Envanterdeki](../GELISTIRME-ENVANTERI.md) davranışı uyarla ve [kontrolleri](../TEST-PLANI.md) tekrarla. Sonuçları, kalan riskleri ve geri dönüş adımlarını PR açıklamasına yaz.

## PR taslağı

**Toprak ön inceleme** · feat/toprak-on-inceleme · 7daf96c · geçici taban 196fb24

EC yöntemi, sulama, ekili ürün ve yıl, önceki ürün, ön inceleme, kaynak etiketi ve ortak puan denetimi. Mevcut analiz satırlarının tamamını silmek yerine son kayıt güncellenir.

Kaynak — PR #2, 25b77a8, Toprak8, Panel8, atkasOnDegerlendirme. Hedef, #1 sonrasında güncel main. [Kontrol sonuçları](../TEST-PLANI.md) ile [teslim düzenini](../GIT-STRATEJISI.md) inceleyin.

| Kontrol | Sonuç |
|---|---|
| Yerel doğrulama | 7 Node testi geçti. İzole ortamda tsc --noEmit ve Vite build geçti. |
| Git farkı | 196fb24 ile karşılaştırıldı. git diff --check geçti. |
| Eksik kontroller | Bun ve .NET SDK bulunamadı. Tarayıcı etkileşimi ve gerçek API doğrulanmadı. |

Yerel iklim ve kriterlerle puan regresyonu geçti. Yöresel araştırma aralıkları ve türe özgü eşikler henüz doğrulanmadı. API ve TarlaKosullari migration testi bekliyor.

**Geri dönüş** — Eski sürüme dönüşte yeni boş bırakılabilir alanları koru. Down öncesinde yeni alanları yedekle.
