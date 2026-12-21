# ATKAS'a katkı

Her geliştirici ve kod ajanı işe [ortak kuralları](AGENTS.md) okuyarak başlar. Kullandığınız araç AGENTS.md dosyasını otomatik okumuyorsa görev başında bu dosyayı belirtin.

## Bir özellik, bir dal, bir PR

1. `git status --short --branch` ile başlayın. `git fetch origin` sonrasında temiz bir çalışma alanında `git switch --no-track -c feat/ozellik-adi origin/main` kullanın. Hatalar için `fix/...` seçin. Yerel çalışma varsa yeni dalı ayrı bir dizinde `git worktree add --no-track -b feat/ozellik-adi ../ATKAS-ozellik origin/main` ile açabilirsiniz.
2. Aynı davranışa ait UI, API, migration ve testleri birlikte teslim edin. Bağımsız bir özellik için güncel main'den yeni dal açın. Bağımlı işler için önce temel PR'ı birleştirin.
3. `git diff --check`, `git diff --cached --check` ve commit sonrasında `git diff --stat origin/main...HEAD` ile kapsamı doğrulayın. Yalnızca ilgili dosyaları gönderin.
4. [PR şablonunu](.github/pull_request_template.md) doldurun. Diğer geliştirici tek özellik kapsamını, mimari uyumu ve deneyebileceği senaryoları kontrol eder. İnceleme yorumlarını çözün ve güncel onayla birleştirin.

## Kod haritası

| Alan | Başlangıç noktası |
| --- | --- |
| Ekranlar ve tarla durumu | `TarimKDS-Frontend/src/App.tsx`, `src/hooks/useTarlaCalismaAlani.ts` |
| API sözleşmesi | Frontend `src/services/apiServices.ts` ve `src/types/tarim.ts`, backend `TarimKDS/Dto` ve `Api/Controllers` |
| Yetki ve iş kuralları | `TarimKDS/Api/Configuration`, `Business/Concrete` ve `Business/Validation` |
| Kalıcılık | `TarimKDS/Entity`, `Data/TarimDb.cs`, `Data/Concrete` ve `Data/Migrations` |

.NET geçişi henüz hedef dalda yoksa API ve Business dizinleri eksik olabilir. Bu durumda yeni sunucu özelliklerini geçiş PR'ı ile koordine edin. Eski Express sunucusuna yeni iş mantığı eklemeyin. Geçişle gelen `CODEX.md` daha ayrıntılı kod haritasını içerir.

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
