# ATKAS çalışma kuralları

## İşe başlarken

- İlk komut `git status --short --branch`. Kullanıcı değişikliklerini koru. Başka işe ait çalışma varsa ayrı bir worktree kullan. İzin almadan reset, clean, stash, zorla gönderim veya dal silme yapma.
- Kök ve ilgili dizinlerin talimatlarını oku. CODEX.md varsa haritasından ilgili akışı bul. Geçiş öncesi dallarda [katkı rehberindeki](CONTRIBUTING.md) haritayı kullan. Kökte .codegraph varsa önce codegraph_explore çağır. Sorguyu ilgili sembollerle ve 3–5 dosyayla sınırla. MCP yoksa CodeGraph CLI kullan. İndeks yoksa ilgili dizinde ara.
- Yerel geliştirmeyi ana ATKAS çalışma ağacında main üzerinden sürdür. Her görevi ayrı, kapsamı dar commit’lerle izle. Ek dal veya worktree gerektiren paralel çalışmayı önceden ekiple kararlaştır. Paylaşılan main’e doğrudan gönderme. Yayın ve ekip incelemesi için [Git stratejisini](docs/GIT-STRATEJISI.md) uygula.
- Uygulamadan önce kapsamı, korunacak davranışları, etkilenen katmanları ve kabul testlerini yaz. Diğer geliştiricinin aynı dosyalarda açık PR'ı varsa kesişimi bildir. İlgisiz düzenlemeleri ayrı işe bırak.
- Yalnızca görevle ilgili dosyaları oku. Büyük logları, kilit dosyalarını ve üretilmiş migration çıktılarını gerektiğinde aç. Küçük işlerde tek ajan yeterli. Kullanıcı delegasyon isterse ilgili uzmanı bir kez çağır ve kısa bulguları al.

## Mimariyi korurken

- Hedef mimari React ve TypeScript istemcisi, ASP.NET Core API ve EF Core üzerinden PostgreSQL'dir. Geçiş sürerken .NET tabanını esas al. Yeni Express sunucusu veya paralel kullanıcı veri deposu oluşturma.
- React'ta mevcut API servisini, tipleri, hook'ları ve bileşenleri kullan. API yolunu, alan adlarını, boş değerleri ve hata biçimini sunucu ve tüketiciyle birlikte kontrol et. Varsa atkas-api-contract becerisini kullan. Beceri bulunmasa da bu kontrolleri uygula.
- Controller HTTP işlemlerini, Business iş kurallarını, Data kalıcılığı yönetsin. Mevcut DTO, doğrulama, bağımlılık kaydı ve hata yönetimi örneklerini izle. Model değişikliklerinde migration ihtiyacını, yabancı anahtarları ve silme davranışını incele.
- Firebase kimliğini, rolleri ve parsel sahipliğini API'de doğrula. İstemciden gelen kimliği tek başına yetki kanıtı sayma. Sırları, kişisel belgeleri ve yerel .data kayıtlarını çıktıya veya Git'e ekleme.
- Mevcut hesaplama motorunu, kimlik sistemini, veri deposunu, paket yöneticisini veya dağıtım mimarisini değiştirmeden önce gerekçeyi, etkilenen tüketicileri, geçiş ve geri dönüş planını yaz. Mimari değişikliği ekip kararıyla ayrı PR'a al. Rutin özellik geliştirmelerinde mevcut yapıyı sürdür.
- Ölçülmeyen veya hesaplanmayan bir değeri gerçek sonuç gibi gösterme. Yerel ön inceleme, sunucu sonucu ve hata durumları ayırt edilebilsin. Harici servis kesildiğinde temel işlemleri koru.
- Anlamlı alan adları kullan. Dosya adlarına sürüm numarası ekleme. Okunabilir kod yaz ve mevcut biçimlendirmeye uy. Yeni bağımlılığın gerekçesini, yapılandırmasını ve temiz kurulum adımlarını belgele.

## Teslim ederken

- Hata düzeltmesinde önce hatayı tekrarla. Özellikte ana akışı ve ilgili hata durumunu test et. Kullanıcı verisi varsa ikinci bir hesabın yetkisiz erişimini de kontrol et.
- Etkilenen katmanların derleme, tip ve test komutlarını çalıştır. Komutları ve sonuçları PR'a yaz. Atlanan kontrolleri gerekçesiyle belirt. Yerel fallback ile gerçek API başarısını ayrı raporla.
- Son farkı hedef dalla karşılaştır. Yalnızca bu özelliğe ait dosyaları dahil et. Paylaşılan depoda diğer geliştiricinin incelemesinden sonra PR yoluyla birleştir.
