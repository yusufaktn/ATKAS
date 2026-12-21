# ATKAS Codex çalışma rehberi

[Ortak kurallar](AGENTS.md) · [Görev takibi](docs/GOREV-TAKIBI.md) · [Entegrasyon planı](docs/ENTEGRASYON-PLANI.md)

Yerel çalışma alanı ATKAS, etkin dal main. [Git düzeni](docs/GIT-STRATEJISI.md) yerel çalışma ile GitHub teslimini ayırır.

## Kod haritası

| Görev | İlk bakılacak yer |
| --- | --- |
| React harita, kayıt ve sonuç ekranı | `TarimKDS-Frontend/src/App.tsx`, `src/hooks/useTarlaCalismaAlani.ts` |
| API bağlantısı ve veri sözleşmesi | Frontend `src/services/apiServices.ts`, `src/types/tarim.ts` ve backend `TarimKDS/Dto/` |
| Parsel, iklim, analiz ve ziraat | `TarimKDS/Api/Controllers/` ve `Business/Concrete/` |
| Firebase oturumu, roller ve admin | `TarimKDS/Api/Configuration/FirebaseKimlikDogrulama.cs`, `Api/Controllers/KullaniciController.cs` |
| Servis ve repository arayüzleri | `TarimKDS/Business/Abstract/`, `TarimKDS/Data/Abstract/` |
| EF Core sorguları | `TarimKDS/Data/Concrete/` |
| İş kuralları ve DTO eşleme | `TarimKDS/Business/Concrete/`, `Business/Validation/`, `Business/Mapping/` |
| Ürün skoru ve iklim kaynağı | `TarimKDS/Business/Uygunluk.cs`, `Business/IklimServisi.cs` |
| Veritabanı modeli ve migration | `TarimKDS/Data/TarimDb.cs`, `Entity/`, gerektiğinde `Data/Migrations/` |

Frontend göreli yolları `TarimKDS-Frontend/`, backend göreli yolları `TarimKDS/` altındadır.

## Kontrol ve devam etme

- C# için depo kökünden `dotnet build TarimKDS/TarimKDS.sln`. React için frontend dizininden `bun run lint` ve gerektiğinde `bun run build`.
- API `localhost:5080` üzerinde çalışır. Vite `/api` isteklerini oraya yönlendirir. PostgreSQL ve migration komutları [README.md](README.md) dosyasında.
- API sözleşmesi değişikliklerinde `$atkas-api-contract` becerisini kullan. İstek ve yanıt tiplerini tüketiciyle birlikte kontrol eder.
- Yeni sohbette görev, etkilenen dosyalar, son başarılı kontrol ve açık kalan tek sorun yeterli başlangıç bağlamıdır. Çalışma sürüyorsa `git diff --stat` ile başlayıp yalnızca ilgili farkı aç.

## Codex araçları

- Windows proje ayarı `.codex/config.toml`, yerel CodeGraph kurulumunu kullanır. Proje güven ayarı uygulanmış olmalı ve `codegraph.cmd` PATH üzerinde bulunmalı. Yönetilen oturum CodeGraph'ı zaten sağlıyorsa mevcut aracı tercih et.
- Her klonda indeks yereldir. İlk kurulum `codegraph init`, kontrol `codegraph status`, indeks geride kalırsa `codegraph sync`. İndeks Git dışında kalır.
- `atkas-kesif` dar kapsamlı kod haritası çıkarır. `atkas-kontrol` mevcut farkı inceler. İkisi de kullanıcının delegasyon istediği görevler içindir.
- Tarayıcı araçlarını UI doğrulaması için kullan. Yerel Git ve EF Core temel akışları karşılar. GitHub PR/issue erişimi gerektiğinde mevcut bağlantıyı kullan.

[Resmî Codex özelleştirme kılavuzu](https://learn.chatgpt.com/docs/customization/overview).
