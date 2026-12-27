# ATKAS'a katkı

Her geliştirici ve kod ajanı işe [ortak kuralları](AGENTS.md) okuyarak başlar. Kullandığınız araç AGENTS.md dosyasını otomatik okumuyorsa görev başında bu dosyayı belirtin.

## Yerel çalışma ve teslim

[Git stratejisini](docs/GIT-STRATEJISI.md) izleyin. Yerel main üzerinde her görevin kodunu, API ve veri değişikliklerini, testlerini ve belgelerini birlikte tutun. [Görev listesini](docs/GOREV-TAKIBI.md) güncelleyin.

Uzak depoya teslimde [PR şablonunu](.github/pull_request_template.md) doldurun. İnceleme ve CI tamamlanınca ekip onayıyla birleştirin.

## Kod haritası

| Alan | Başlangıç noktası |
| --- | --- |
| Ekranlar ve tarla durumu | `TarimKDS-Frontend/src/App.tsx`, `src/hooks/useTarlaCalismaAlani.ts` |
| API sözleşmesi | Frontend `src/services/apiServices.ts` ve `src/types/tarim.ts`, backend `TarimKDS/Dto` ve `Api/Controllers` |
| Yetki ve iş kuralları | `TarimKDS/Api/Configuration`, `Business/Concrete` ve `Business/Validation` |
| Kalıcılık | `TarimKDS/Entity`, `Data/TarimDb.cs`, `Data/Concrete` ve `Data/Migrations` |

Ayrıntılı kod haritası [CODEX.md](CODEX.md) içinde. Tüm yeni sunucu işlemlerini ASP.NET Core katmanlarına ekleyin.

## Yerel kontroller

Depo kökünde .NET 8 ile çalıştırın.

```sh
dotnet restore TarimKDS/TarimKDS.sln
dotnet build TarimKDS/TarimKDS.sln -c Release --no-restore
dotnet test TarimKDS/TarimKDS.sln -c Release --no-build
```

`TarimKDS-Frontend` içinde Bun ve Node.js 24 ile çalıştırın.

```sh
bun install --frozen-lockfile
bun run lint
bun run build
```

Paket test komutu tanımlıysa `bun run test`, yalnızca Node test dizini varsa `node --test` çalıştırın. Test projesi veya test dosyası yoksa bunu PR'da belirtin. Başarılı derleme, çalışan bir API veya test kapsamı anlamına gelmez.

## İnceleyenin kontrolü

- Özelliğin başarılı ve hatalı akışlarını deneyin. Yetki değiştiyse farklı hesaplarla kontrol edin.
- Şema değiştiyse test veritabanında mevcut kayıtları ve ilişki davranışını doğrulayın.
- Otomatik kontrollerin son commit'e ait olduğunu kontrol edin. Zorunlu kontrol görünmüyorsa dalı güncel main ile eşitleyin.
- Yeni mimari kararları ve geri dönüş yolunu PR'da kayda geçirin.
