# ATK-003 · Bilgi bankası

[Durum, test sonucu ve PR](../GOREV-TAKIBI.md) · feat/bilgi-bankasi

## Kapsam

Kaynaklar — atkas-bilgi-bankasi.json. Bağımlılıklar — —.

React bileşenleri, veri ve gezinme. Mevcut harita ve oturum korunur.

## Kabul senaryosu

Bitki ve kategori filtreleri birlikte çalışır. Kaynağı ve teyit durumu görünmeyen kayıt öneriye dönüşmez.

Önce bu senaryoyu tabanda kaydet. [Envanterdeki](../GELISTIRME-ENVANTERI.md) davranışı uyarla ve [kontrolleri](../TEST-PLANI.md) tekrarla. Sonuçları, kalan riskleri ve geri dönüş adımlarını PR açıklamasına yaz.

## PR taslağı

**Bilgi bankası** · feat/bilgi-bankasi · a7a48c8 · geçici taban 196fb24

Toprak adımında 13 kayıt, altı kategori, bitki ve metin filtreleri. Kaynağı göster, arşivi güncel reçete gibi sunma.

Kaynak — PR #2, 25b77a8, atkas-bilgi-bankasi.json. Hedef, #1 sonrasında güncel main. [Kontrol sonuçları](../TEST-PLANI.md) ile [teslim düzenini](../GIT-STRATEJISI.md) inceleyin.

| Kontrol | Sonuç |
|---|---|
| Yerel doğrulama | 6 Node testi geçti. İzole ortamda tsc --noEmit ve Vite build geçti. |
| Git farkı | 196fb24 ile karşılaştırıldı. git diff --check geçti. |
| Eksik kontroller | Bun ve .NET SDK bulunamadı. Tarayıcı etkileşimi ve gerçek API doğrulanmadı. |

Kaynak adresleri HTTPS biçiminde, 13 kart doğrulandı. Canlı ruhsat, kaynak tarihi ve ürün eşleşmeleri doğrulanmadı. İlaç dozu ve doğrulanmamış uygulama bilgileri gösterilmez.

**Geri dönüş** — Ekran ve veri modülünü birlikte geri al.
