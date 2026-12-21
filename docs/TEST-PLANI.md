# Kabul ve regresyon

Temiz kurulum için [README](../README.md) adımlarını kullan. Her görev belgesindeki senaryoyu önce tabanda, sonra dalda çalıştır.

- Frontend dizininde bun install --frozen-lockfile, bun run lint, node --test ve bun run build çalıştır. Mobil ve masaüstünde misafir, çiftçi, mühendis ve yönetici akışlarını dene.
- Kökte dotnet restore TarimKDS/TarimKDS.sln, dotnet build TarimKDS/TarimKDS.sln ve dotnet test TarimKDS/TarimKDS.sln çalıştır. Test sayısını kaydet. İlk backend değişikliğinde test projesi ekle.
- AtkasTest ve demo-atkas ile iki hesap kullan. Gerçek API’de başarı, geçersiz istek, oturumsuz istek, farklı sahip ve kesintiyi kontrol et. Tarayıcıdaki yerel sonucu ayrıca kaydet.
- Migration öncesi ve sonrası test kayıtlarını karşılaştır. Yetim kayıt ve yanlış silme kontrolü yap.
- CBS için [[40.34,26.68],[40.341,26.68],[40.34,26.681]] üçgenini katman varken ve yokken dene. Konumu sınır kaynağıyla doğrula.
- Sulanabilir tınlı parselde pH 7, ECe 1 ve organik madde %3 ile gerçek iklim ve kriterleri kullan. Eksik tahlille karşılaştır.

196fb24 tabanında Node ile dört geometri testi geçti. İzole önbellek ortamında tsc --noEmit ve Vite 8.4.4 geçti. Ana paket 633,02 kB, PDF 1709,38 kB. Bun kilidi, .NET SDK, tarayıcı ve canlı servisler bu ölçümle doğrulanmadı.
