# Riskler ve teslim engelleri

| Risk | Kontrol |
|---|---|
| #1 ile #2 aynı giriş noktalarını değiştiriyor | App, API servisi, çalışma alanı ve bağımlılıkları dosya bazında kopyalama. server.ts geri gelmemeli. |
| Uzak main yerel birleşimi içermiyor | GitHub tesliminden önce #1, #3 ve #4 durumunu kontrol et. CI işlerinin çalıştığını doğrulamadan zorunlu yapma. |
| CBS katmanı yok | Lisans, GeoJSON biçimi, sürüm ve yüklemeyi doğrula. Doğrulanmamış çizime onay verme. |
| Tahlil eksik | İlk ürünü otomatik seçme. EksikVeri durumundaki sıfırı gerçek puan gösterme. |
| Veri kaybı | Test veritabanında migration, ilişki ve eşzamanlı yazma kontrolü yap. |
| Görsel ve içerik izinleri | Yayından önce kullanım hakkı ve kaynak güncelliğini doğrula. |
| Harici analiz | Onay, zaman aşımı ve parsel değişimi test edilmeden devreye alma. |
