# Lapseki sınır doğrulaması

Kaynak paketinde izinli bir ilçe katmanı bulunmuyor. Varsayılan kurulumda katman yüklenmez. Çizim ve mevcut kayıt akışı sürer. CBS onayı tutulmaz. Mühendis incelemesi ayrı bir işlemdir.

Dağıtım için yetkili veri sağlayıcıdan alınan Lapseki ilçe sınırının üreticisini, kaynak bağlantısını, sürümünü, tarihi ve kullanım iznini kayıt altına alın. İzin doğrulanana kadar katmanı etkinleştirmeyin. Testteki dikdörtgen gerçek sınır yerine kullanılamaz.

1. İki boyutlu WGS84 GeoJSON Polygon veya MultiPolygon geometrisini ya da bunu içeren tek Feature dosyasını yayın dizini dışında saklayın. Halkalar kapalı, sıra boylam ve enlem olmalıdır.
2. API ortamında Cbs__SinirDosyasi değerini dosyanın tam yoluna ayarlayın ve API’yi yeniden başlatın. Kaldırmak için ayarı silip yeniden başlatın.
3. POST /api/cbs/dogrula çağrısında poligonKoordinatJson alanı metin içinde enlem ve boylam çiftleri dizisidir. Yanıtın durum alanı Iceride, Disarida, Gecersiz, CizimYok veya KatmanYok olur.
4. dotnet restore ve dotnet test TarimKDS/TarimKDS.sln sonrasında içeride, dışarıda, delikli, kesişen ve eksik katman örneklerini gerçek API ve parsel kaydında tekrarlayın.

NetTopologySuite 2.6.0 girintili sınırlar ve iç halkalar dahil tüm alanı karşılaştırır. Doğrulama kayıt sırasında tekrar yapılır. Yeni veritabanı alanı yoktur.
