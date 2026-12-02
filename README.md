# ATKAS

Codex ile geliştirme için [proje rehberi](CODEX.md).

ATKAS, Lapseki’deki tarla, iklim ve toprak verileriyle ürün uygunluğunu değerlendirir.
React arayüzü ASP.NET Core 8 API’ye bağlanır. PostgreSQL tablolarını EF Core yönetir.

## Yerel kurulum

Çalışan bir PostgreSQL sunucusunda bir kullanıcıya ait `atkas_dev` veritabanı oluşturun.
Depo kökünde aşağıdaki komutları çalıştırın. Bağlantı bilgisini kendi değerlerinizle doldurun.

```powershell
dotnet tool restore
dotnet user-secrets set --project TarimKDS/Api "ConnectionStrings:Atkas" "Host=localhost;Port=5432;Database=atkas_dev;Username=atkas_dev_app;Password=<parola>"
dotnet tool run dotnet-ef database update --project TarimKDS/Data --startup-project TarimKDS/Api
dotnet run --project TarimKDS/Api -- seed
dotnet run --project TarimKDS/Api
```

Express döneminden kalan yerel JSON dosyalarını taşımak için, **seed komutundan önce**
`dotnet run --project TarimKDS/Api -- import "<.data klasörünün tam yolu>"` çalıştırın.
Aktarım mevcut kimlikleri ve ürün adlarını korur, veritabanında zaten bulunan kayıtları atlar.
Sahiplik bilgisi olmayan kişisel parseller ziraat ve admin ekranlarından görülebilir.

Başka bir terminalde `TarimKDS-Frontend` klasöründe `bun install --frozen-lockfile`
ve `bun run dev` çalıştırın. Vite, `/api` isteklerini `http://localhost:5080` adresine yönlendirir.
Frontend `VITE_API_URL` ile farklı bir adresteki API’ye doğrudan bağlanıyorsa
API’de `Frontend__Origin` değerini frontend’in adresine ayarlayın.
Firebase Google girişinde kullanılan adresi Firebase projesinin yetkili alan adları listesine ekleyin.
Yerelde `http://localhost:5080` veya Vite kullanıyorsanız Firebase Authentication ayarlarına
`localhost` alan adını ekleyin ve Google sağlayıcısını etkinleştirin.
İlk yönetici hesabını yerelde şu komutla tanımlayın.

```powershell
dotnet user-secrets set --project TarimKDS/Api "Auth:AdminEmail" "<yönetici Google e-postası>"
```

Üretim için önce frontend’de `bun run build`, sonra depo kökünde
`dotnet publish TarimKDS/Api -c Release` çalıştırın. Yayın çıktısı React’i ve API’yi aynı adresten sunar.
Sunucuda `ConnectionStrings__Atkas` ve `Auth__AdminEmail` ortam değişkenlerini ayarlayın.
Veritabanı migration’ını uygulayın ve yayın alan adını Firebase Authentication’a ekleyin.
