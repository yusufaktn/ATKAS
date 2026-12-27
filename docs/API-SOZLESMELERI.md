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

## Tarla dijital ikizi ve üretim takvimi

`GET /api/parseller` ve `POST /api/parseller` yanıtlarında `toprak` ve `takvim` boş olabilir. Parsel kaydı 201 döner. React istemcisinde `ParselService` ve `useTarlaCalismaAlani` kullanılır. Tarihler YYYY-AA-GG biçimindedir.

- `toprak.uretimAmaci` eski kayıtlarda boş olabilir. `ekili` için `ekiliUrun` ve gelecekte olmayan `ekimTarihi` zorunludur. `ekiliYil` verilirse tarihle uyuşmalıdır. İsteğe bağlı `beklenenVerim` kg/da cinsindendir.
- `bitkiSagligi` iyi, belirti veya zayif olabilir. `hastalikRiski` dusuk, orta veya yuksek olabilir. En az biri girilirse `gozlemTarihi` ekim ile bugün arasında olmalıdır. Bunlar kullanıcı gözlemidir.
- `oneri` için ekili ürün, ekim tarihi, ekili yıl, verim ve gözlem alanları boş kalır. İstenen `ekimDonemi` YYYY-AA biçimindedir.
- Takvim yalnızca örnek olmayan parselin sahibine döner. Parsel POST işlemi takvimi değiştirmez. Otomatik tarihler istemcide tahmin edilir. Kişisel işler, otomatik iş değişiklikleri ve hatırlatma aralığı saklanır.

### ATK-009

`PUT /api/parseller/{id}/takvim` aktif hesap ve parsel sahipliği ister. `ParselService.takvimKaydet` listenin tamamını gönderir. İlk sürüm 0'dır. Başarılı yanıt 200 ve bir artırılmış sürümle aynı veri yapısıdır.

```json
{
  "surum": 0,
  "hatirlatmaGun": 3,
  "islemler": [
    { "id": "el-1", "tarih": "2026-11-01", "durum": "acik", "baslik": "Tarla kontrolü" }
  ]
}
```

Hatırlatma 0, 1, 3 veya 7 gündür. En fazla 1000 iş ve 512 KiB gövde kabul edilir. Kimlikler benzersizdir. `el-` için başlık zorunlu, `oto-` için boştur. `urun` isteğe bağlıdır. Durum acik, bitti veya atla olabilir. Gelecekteki işlem tamamlanamaz. Hatalı veri 400, oturumsuz istek 401, yetkisiz hesap 403, bulunamayan parsel 404, eski sürüm 409 döndürür. 409 durumunda listeyi yeniden okuyun. İş kuralı mesajı varsa `hata` alanındadır.

### ATK-015

`POST /api/atkas-uydu/analiz` çağrısını `AtkasUyduService.analiz` yapar. Aktif oturum ve her sorguda onay gerekir.

```json
{ "id": 12, "sensor": "s2", "start": "2025-04-01", "end": "2025-04-10", "onay": true }
```

Sınır yalnız kayıtlı parselden okunur. Alan 0,1–5000 da olmalıdır. Tarih farkı en az 1 gündür. Üst sınır s2 için 366, s3 için 31, s1, ls, smap, modis ve modist için 90 gündür. Başlangıç 2013 öncesi, bitiş UTC yarın sonrasında olamaz.

Başarıda 200 ve Python işlemcisinin sensöre özgü `data` nesnesi döner. Hatalı sorgu veya sınır 400, oturumsuz 401, aktif olmayan hesap 403, başka hesaba ait veya bulunamayan tarla 404, kapasite doluysa 429, sağlayıcı hatası 502, çalıştırıcı hatası 503 ve zaman aşımı 504 döner. Hata ölçüm olarak yorumlanmaz.
