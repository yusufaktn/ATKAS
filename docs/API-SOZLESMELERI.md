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
