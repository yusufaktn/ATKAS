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

## 27 Aralık 2026 doğrulaması

Yukarıdaki eski birleşim kaydından sonra yapılan kontroller aşağıdadır.

- 321389a ön yüz arşivinde Bun 1.5.0 ile `bun install --frozen-lockfile`, `bun run lint`, `node --test` (59 test) ve `bun run build` geçti. Ek yıl geçişi testiyle çalışma ağacında `node --test` 60/60 geçti. Büyük paket uyarısı sürüyor.
- Kök dizinde `dotnet restore TarimKDS/TarimKDS.sln`, `dotnet build TarimKDS/TarimKDS.sln -c Release --no-restore` ve `dotnet test TarimKDS/Business.Tests -c Release --no-build` geçti. 39/39 test, sıfır derleme uyarısı. `dotnet ef migrations has-pending-model-changes --project TarimKDS/Data --startup-project TarimKDS/Api --configuration Release --no-build` fark bulmadı.
- Boş ve izole PostgreSQL kümesinde FirmaProfili sürümünde sentetik parsel eklendi. TarlaDijitalIkizi ve UretimTakvimi uygulandı. Parselin adı, sahibi ve merkezi korundu. Yeni TakvimJson alanı boştu. Kabul testi sonrası ilk parsel kaldı, beş bağlı tabloda kayıt kalmadı.
- [Test profili](../README.md#yerel-test-hesapları) ile 5081 üzerinde gerçek API, 9099 üzerinde demo-atkas Auth emülatörü çalışırken kökten `node scripts/takvim-api-kontrol.mjs` çalıştırın. İki sentetik kullanıcı emülatörde oluşturulur. Bu test kendisinin eklediği parsel ve gideri siler. Her çalıştırmada ayrı bir test veritabanı kullanın.
- 401, 403, 404, onaysız uydu ve geçersiz takvim için 400, eski sürüm ve bağlı kayıtlı silme için 409 doğrulandı. Görev ve 80 TL gider paralel yazıldı ve yeniden okundu. İkinci turda yalnızca test API'si ve Node için `ATKAS_PYTHON=atkas-test-islemci-yok.exe` ile işlemci kesintisinde 503 doğrulandı.
- Canlı sağlayıcı, gerçek zaman aşımı ve tüm rollerin mobil ve masaüstü tarayıcı matrisi bu turda çalıştırılmadı.
