# ATK-001 · Ana sayfa

[Durum, test sonucu ve PR](../GOREV-TAKIBI.md) · feat/ana-sayfa

## Kapsam

Kaynaklar — Anasayfa, ak7, YuzenNavbar. Bağımlılıklar — —.

React bileşenleri, veri ve gezinme. Mevcut harita ve oturum korunur.

## Kabul senaryosu

Giriş ve çıkıştan sonra doğru rol ekranı açılır. Misafir haritaya geçebilir. Mobilde menü ve rehber kullanılabilir.

Önce bu senaryoyu tabanda kaydet. [Envanterdeki](../GELISTIRME-ENVANTERI.md) davranışı uyarla ve [kontrolleri](../TEST-PLANI.md) tekrarla. Sonuçları, kalan riskleri ve geri dönüş adımlarını PR açıklamasına yaz.

## PR taslağı

**Ana sayfa** · feat/ana-sayfa · 8996efc · geçici taban 196fb24

Ana sayfa, haber bağlantıları, iki rehber, misafir haritası, giriş ve mevcut rol yönlendirmesi. Görseller PR #2 içindeki ak7 klasöründen src/assets altına taşındı.

Kaynak — PR #2, 25b77a8, Anasayfa, ak7, YuzenNavbar. Hedef, #1 sonrasında güncel main. [Kontrol sonuçları](../TEST-PLANI.md) ile [teslim düzenini](../GIT-STRATEJISI.md) inceleyin.

| Kontrol | Sonuç |
|---|---|
| Yerel doğrulama | 6 Node testi geçti. İzole ortamda tsc --noEmit ve Vite build geçti. |
| Git farkı | 196fb24 ile karşılaştırıldı. git diff --check geçti. |
| Eksik kontroller | Bun ve .NET SDK bulunamadı. Tarayıcı etkileşimi ve gerçek API doğrulanmadı. |

Beş görsel yayında ve iki yönlendirme testi geçti. Haberlerin güncelliği ile görsel kullanım hakları teyit edilmedi. Oturum kapatma ve mobil görünüm tarayıcıda denenmeli.

**Geri dönüş** — Arayüz dalını geri al. Şema değişikliği yok.
