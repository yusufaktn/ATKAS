# API kontrol noktaları

Mevcut GET /api/parseller görünür listeyi döndürür. POST /api/parseller ve DELETE /api/parseller/{id} Aktif politikasıyla korunur. Sunucu Firebase oturumundan gelen claim’leri ve mevcut parsel politikasını uygular. Parsel kimliği sayısal, kullanıcı kimliği metindir. İstemci beyanı sahiplik sağlamaz.

| İş | Sözleşmede kontrol edilecekler |
|---|---|
| CBS | Koordinat sırası, katman durumu, geçersiz geometri ve kayıt anında kontrol |
| Toprak | Ölçüm birimi, eksik değer, sunucu sonucu ve ön inceleme ayrımı |
| Defter ve görev | Parsel, yıl, kayıt kimliği, tutar hassasiyeti, eşzamanlı düzenleme |
| Gözlem | Parsel ve gözlem kimliği, dosya sınırları, gönderim onayı |
| Sağlayıcı | Veri tarihi, hata ve zaman aşımı, erişim kapsamı |

Bunlar planlanan davranışlardır. Uygulama PR’ında gerçek HTTP yolu, DTO, boş alan, hata ve servis tüketicisini birlikte kaydet. GET /api/health veritabanı sağlık kontrolüne ayrılmıştır.

## Yerel main içindeki değişiklikler

- ATK-004 POST /api/cbs/dogrula isteği poligonKoordinatJson metni alır. durum alanı Iceride, Disarida, Gecersiz, KatmanYok veya CizimYok olur. Parsel kaydında geçersiz ve dışarıdaki çizim reddedilir. Kullanılamayan katman onay üretmez.
- ATK-005 toprak nesnesindeki ecDegeri, ecYontemi, ekiliUrun, ekiliYil, sulanabilir ve oncekiUrun boş bırakılabilir. EC birimi dS/m, yöntem ece, 25, 5 veya yok. hesapKaynak istemcide atanır.
- ATK-007 GET ve POST /api/parseller/{parselId}/defter/{yil}, DELETE aynı yolda /{id} ekiyle çalışır. Aktif hesap ve parsel yetkisi gerekir. GET kayitlar, gelir, gider, hasatKg döndürür. POST tarih, tur, kategori, miktar, birim, birimFiyati ve not alır. Hasat kg ve fiyatsızdır. Ekleme 201, silme 204. Bağlı kayıtta parsel silme çakışma hatası verir.
- ATK-011 GET /api/iklim/tahmin?lat=40.34&lng=26.68 yanıtında durum ve gunler döner. Guncel dışındaki Eski, Eksik, Ulasilamiyor durumları boş liste verir. Geçersiz konum iş kuralı hatasıdır.
