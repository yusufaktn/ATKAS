# ATK-007 · Tarla defteri

[Durum, test sonucu ve PR](../GOREV-TAKIBI.md) · feat/tarla-defteri

## Kapsam

Kaynaklar — AtkasDefterServer, AtkasEkonomiPaneli. Bağımlılıklar — —.

[API sözleşmesini](../API-SOZLESMELERI.md) kontrol et. React ve servis tüketicisiyle birlikte ilgili Business, DTO ve kalıcılık değişikliklerini teslim et. Mevcut parsel yetkisini koru.

## Kabul senaryosu

İki hesap ve iki sezonda gelir, gider ve hasadı doğrula. Ondalık tutarlar ve eşzamanlı eklemeler korunmalı. Bağlı kayıtta parsel silmeyi reddet.

Önce bu senaryoyu tabanda kaydet. [Envanterdeki](../GELISTIRME-ENVANTERI.md) davranışı uyarla ve [kontrolleri](../TEST-PLANI.md) tekrarla. Sonuçları, kalan riskleri ve geri dönüş adımlarını PR açıklamasına yaz.

## PR taslağı

**Tarla defteri** · feat/tarla-defteri · 863cab8 · geçici taban 196fb24

Parsel ve takvim yılı bazında gelir, gider ve hasat listesini görüntüle, satır ekle ve onayla sil. Tutarlar sunucuda decimal ile hesaplanır. Bağlı kayıt varken parsel silinmez.

Kaynak — PR #2, 25b77a8, AtkasDefterServer, AtkasEkonomiPaneli. Hedef, #1 sonrasında güncel main. [Kontrol sonuçları](../TEST-PLANI.md) ile [teslim düzenini](../GIT-STRATEJISI.md) inceleyin.

| Kontrol | Sonuç |
|---|---|
| Yerel doğrulama | 4 Node testi geçti. İzole ortamda tsc --noEmit ve Vite build geçti. |
| Git farkı | 196fb24 ile karşılaştırıldı. git diff --check geçti. |
| Eksik kontroller | Bun ve .NET SDK bulunamadı. Tarayıcı etkileşimi ve gerçek API doğrulanmadı. |

TarlaDefteri migration, iki hesap ve eşzamanlı işlem doğrulaması bekliyor. Sezon kapanışı, mülkiyet özeti ve kayıt düzenleme henüz taşınmadı.

**Geri dönüş** — Önce yazmayı durdur ve tabloyu yedekle. Eski uygulama sürümüne dönüldüğünde tabloyu koru. Down tabloyu siler.
