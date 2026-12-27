# ATKAS

Codex ile geliştirme için [proje rehberi](CODEX.md).

ATKAS, Lapseki’deki tarla, iklim ve toprak verileriyle ürün uygunluğunu değerlendirir.
React arayüzü ASP.NET Core 8 API’ye bağlanır. PostgreSQL tablolarını EF Core yönetir.

[Entegrasyon planı](docs/ENTEGRASYON-PLANI.md) · [Görev takibi](docs/GOREV-TAKIBI.md) · [Mimari](docs/MIMARI.md)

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
`localhost` alan adını ekleyin. Authentication → Sign-in method ekranında Google ve
E-posta/Şifre sağlayıcılarını etkinleştirin.
İlk yönetici hesabını yerelde şu komutla tanımlayın.

```powershell
dotnet user-secrets set --project TarimKDS/Api "Auth:AdminEmail" "<yönetici Google e-postası>"
dotnet user-secrets set --project TarimKDS/Api "Firebase:WebApiKey" "<aynı Firebase projesinin Web API anahtarı>"
```

## Ana sayfadan kayıt

**Giriş yap** veya **Sisteme giriş** ile açılan form POST /api/auth/kayit
üzerinden hesap oluşturur. Yukarıdaki Firebase Web API anahtarını ve
E-posta/Şifre sağlayıcısını yapılandırın. FirmaProfili migration’ını uygulayın.
Doğrulama e-postasındaki bağlantıya tıklayan kullanıcı şifresiyle giriş yapabilir.

Ziraat mühendisi seçimi yetki talebi oluşturur. Yeni hesap çiftçi yetkileriyle
başlar. Yönetici, **Kullanıcılar** bölümünde talebi inceleyip uygun hesabın
rolünü **Ziraat Mühendisi** olarak değiştirebilir.

## Yönetici panelinden hesap açma

Yönetici **Kullanıcılar → Kullanıcı hesabı oluştur** bölümünde ad, e-posta, başlangıç
şifresi ve rol girer. API, Firebase hesabını açar ve UID’sini PostgreSQL profiline bağlar.
Eski bir profilin Firebase hesabı henüz bağlı değilse mevcut rolü korunur.
Kullanıcı **E-posta ve Şifreyle Giriş Yap** seçeneğini kullanır. İlk girişte
doğrulama bağlantısı gönderilir. E-posta doğrulandıktan sonra tekrar giriş yapılır.
Kullanıcı **Şifremi Unuttum** ile kendi şifresini sıfırlayabilir.

## Yerel test hesapları

`AtkasTest` profili API’yi `127.0.0.1:5081` üzerinde çalıştırır. Firebase Authentication
emülatörü `demo-atkas` projesini, API ise ayrı bir PostgreSQL test veritabanını kullanır.

1. Ayrı bir PostgreSQL test veritabanı oluşturun ve bağlantısını tanımlayın. Depo kökünde
   migration çalıştırırken aynı test bağlantısını geçici ortam değişkeni olarak verin.

   ```powershell
   dotnet user-secrets set --project TarimKDS/Api "ConnectionStrings:AtkasTest" "<test PostgreSQL bağlantısı>"
   $env:ConnectionStrings__Atkas = "<test PostgreSQL bağlantısı>"
   dotnet tool run dotnet-ef database update --project TarimKDS/Data --startup-project TarimKDS/Api
   Remove-Item Env:ConnectionStrings__Atkas
   dotnet run --project TarimKDS/Api --launch-profile AtkasTest -- seed
   dotnet run --project TarimKDS/Api --launch-profile AtkasTest
   ```

2. Depo kökünde başka bir terminalde Firebase emülatörünü başlatın.

   ```powershell
   npx firebase-tools emulators:start --only auth --project demo-atkas --config firebase.test.json --import .firebase-test-data --export-on-exit .firebase-test-data
   ```

3. Depo kökünde `node scripts/test-hesaplari.mjs` çalıştırın. Ardından
   `TarimKDS-Frontend` klasöründe test arayüzünü başlatın.

   ```powershell
   $env:ATKAS_API_PROXY = "http://127.0.0.1:5081"
   $env:VITE_FIREBASE_AUTH_EMULATOR = "true"
   bun run dev --host 127.0.0.1 --port 5174 --strictPort --bypass-lock
   ```

4. `http://127.0.0.1:5174` adresinde **Google ile Giriş Yap** düğmesine basın ve
   emülatör penceresinde `ciftci@atkas.invalid`, `muhendis@atkas.invalid` veya
   `admin@atkas.invalid` hesabını seçin. Bu test hesapları şifresizdir.

## Üretim

Üretim için önce frontend’de `bun run build`, sonra depo kökünde
`dotnet publish TarimKDS/Api -c Release` çalıştırın. Yayın çıktısı React’i ve API’yi aynı adresten sunar.
Sunucuda `ConnectionStrings__Atkas`, `Auth__AdminEmail` ve `Firebase__WebApiKey`
ortam değişkenlerini ayarlayın.
Veritabanı migration’ını uygulayın ve yayın alan adını Firebase Authentication’a ekleyin.

### Uydu işlemcisi

API, kayıtlı parsel sahibinin onayıyla Python işlemcisini çağırır. Sunucuda Earth Engine erişimi olan bir hesapla `earthengine authenticate` çalıştırın ve kayıtlı proje kimliğini `ATKAS_EE_PROJECT` ile tanımlayın. Python ortamında `python -m pip install earthengine-api requests netCDF4 numpy` çalıştırın. API'yi başlatmadan önce `ATKAS_PYTHON` değişkenine bu ortamın Python çalıştırılabilir dosyasının tam yolunu atayın.

Sentinel-3 için `ATKAS_CDSE_CLIENT_ID` ve `ATKAS_CDSE_CLIENT_SECRET` tanımlıysa Copernicus istatistik hizmeti kullanılır. Diğer kurulumlarda Microsoft Planetary Computer arşivindeki NetCDF dosyalarını okumak için netCDF4 ve NumPy gerekir. Bu sürüm yerel testte netCDF4 1.7.6 ile çalıştırıldı. SMAP L3 gözlemi yetersizse ekran L4 model tahminini ayrıca etiketler.
