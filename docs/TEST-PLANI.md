# Kabul ve regresyon

Temiz kurulum için [README](../README.md) adımlarını kullan. Her görev belgesindeki senaryoyu önce tabanda, sonra dalda çalıştır.

- Frontend dizininde bun install --frozen-lockfile, bun run lint, node --test ve bun run build çalıştır. Mobil ve masaüstünde misafir, çiftçi, mühendis ve yönetici akışlarını dene.
- Kökte dotnet restore TarimKDS/TarimKDS.sln, dotnet build TarimKDS/TarimKDS.sln ve dotnet test TarimKDS/TarimKDS.sln çalıştır. Test sayısını kaydet. İlk backend değişikliğinde test projesi ekle.
- AtkasTest ve demo-atkas ile iki hesap kullan. Gerçek API’de başarı, geçersiz istek, oturumsuz istek, farklı sahip ve kesintiyi kontrol et. Tarayıcıdaki yerel sonucu ayrıca kaydet.
- Migration öncesi ve sonrası test kayıtlarını karşılaştır. Yetim kayıt ve yanlış silme kontrolü yap.
- CBS için [[40.34,26.68],[40.341,26.68],[40.34,26.681]] üçgenini katman varken ve yokken dene. Konumu sınır kaynağıyla doğrula.
- Sulanabilir tınlı parselde pH 7, ECe 1 ve organik madde %3 ile gerçek iklim ve kriterleri kullan. Eksik tahlille karşılaştır.

196fb24 tabanında Node ile dört geometri testi geçti. İzole önbellek ortamında tsc --noEmit ve Vite 8.4.4 geçti. Ana paket 633,02 kB, PDF 1709,38 kB. Bun kilidi, .NET SDK, tarayıcı ve canlı servisler bu ölçümle doğrulanmadı.

## Birleşik ön yüz kontrolü

Yedi dal yerel main’e alındı. Birleşimden sonra Node testleri ana çalışma ağacında, TypeScript ve Vite kontrolleri ana çalışma ağacının izole kopyasında tekrarlandı. Son kontrolde metin çakışması yok. Node 26 ile 13 test geçti. tsc --noEmit ve Vite 8.4.4 başarılı. React statik çıktısında ana sayfa, beş görselin dosyası, 26 makine ve 13 bilgi kartı doğrulandı. Ana JS 644,38 kB, PDF 1709,44 kB. 500 kB üzeri paket uyarısı sürüyor.

Çevrimdışı kontrolde #2 kilidindeki yerel önbellek paketleri ayrı dizinde kullanıldı. Depo bağımlılıkları değişmedi. Sonuçlar Bun ile temiz kurulumu kanıtlamaz. Chrome yerel bağlantı ve grafik işlemlerini tamamlayamadı. Firebase emülatörüyle iki hesap, PostgreSQL, .NET testleri ve canlı servisler bekliyor.

Business.Tests çözüm içinde bir kez tanımlıdır. TarlaKosullari migration’ından sonra TarlaDefteri gelir. Son migration hedef modeli birleşik snapshot ile eşleştirildi. .NET 8 SDK hazır olduğunda depoda dotnet tool restore, dotnet test TarimKDS/TarimKDS.sln ve dotnet tool run dotnet-ef migrations has-pending-model-changes --project TarimKDS/Data --startup-project TarimKDS/Api kontrollerini yap. README’deki ayrı test veritabanında migration öncesi ve sonrası verileri karşılaştır. Bu kontroller henüz çalıştırılmadı.
