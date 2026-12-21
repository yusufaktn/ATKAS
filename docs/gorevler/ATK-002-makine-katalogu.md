# ATK-002 · Makine kataloğu

[Durum, test sonucu ve PR](../GOREV-TAKIBI.md) · feat/makine-katalogu

## Kapsam

Kaynaklar — MakineKatalog, MakineFotograflari. Bağımlılıklar — —.

React bileşenleri, veri ve gezinme. Mevcut harita ve oturum korunur.

## Kabul senaryosu

Türkçe arama ve kategori birlikte çalışır. Boş sonuç ve fotoğraf kesintisi kataloğu engellemez.

Önce bu senaryoyu tabanda kaydet. [Envanterdeki](../GELISTIRME-ENVANTERI.md) davranışı uyarla ve [kontrolleri](../TEST-PLANI.md) tekrarla. Sonuçları, kalan riskleri ve geri dönüş adımlarını PR açıklamasına yaz.

## PR taslağı

**Makine kataloğu** · feat/makine-katalogu · 9fe6ab3 · geçici taban 196fb24

Tarla yeri adımında isteğe bağlı yüklenen 26 makinelik katalog, Türkçe arama, kategori, Wikimedia Commons üzerinde fotoğraf sorgusu ve kaynak bağlantısı.

Kaynak — PR #2, 25b77a8, MakineKatalog, MakineFotograflari. Hedef, #1 sonrasında güncel main. [Kontrol sonuçları](../TEST-PLANI.md) ile [teslim düzenini](../GIT-STRATEJISI.md) inceleyin.

| Kontrol | Sonuç |
|---|---|
| Yerel doğrulama | 6 Node testi geçti. İzole ortamda tsc --noEmit ve Vite build geçti. |
| Git farkı | 196fb24 ile karşılaştırıldı. git diff --check geçti. |
| Eksik kontroller | Bun ve .NET SDK bulunamadı. Tarayıcı etkileşimi ve gerçek API doğrulanmadı. |

Statik React çıktısında 26 kart doğrulandı. Canlı görseller ve atıflar doğrulanmadı. Ana sayfaya doğrudan katalog kısayolu ve eski şemalar aktarılmadı.

**Geri dönüş** — Katalog ve açma kontrolünü birlikte geri al.
