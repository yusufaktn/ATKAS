# ATKAS Proje Arka Planı

ATKAS, Çanakkale’nin Lapseki ilçesindeki tarlalar için ürün uygunluğunu değerlendiren bir tarımsal karar destek uygulamasıdır. Kullanıcı haritada tarlasını çizer veya bir örnek parsel seçer. Uygulama, konuma ait iklim bilgilerini ve kullanıcının girdiği toprak değerlerini ürün kriterleriyle karşılaştırır. Sonuç ekranında her ürünün uygunluk düzeyi, puanı ve bu değerlendirmenin gerekçeleri gösterilir.

Çiftçi kendi parsellerini kaydedebilir ve sonuçlarını PDF olarak indirebilir. Ziraat mühendisi parselleri inceleyip görüş ekleyebilir. Yönetici kullanıcıların rollerini, hesap durumlarını ve ürün kriterlerini düzenleyebilir. Örnek parseller ve ürün analizi oturum açmadan kullanılabilir.

## Veri nereden geliyor?

| Veri | Kaynağı ve kullanım şekli |
| --- | --- |
| Yol haritası ve uydu görüntüsü | Tarayıcı, temel harita katmanını **OpenStreetMap**’ten, uydu katmanını **Esri World Imagery**’den alır. [Harita bileşeni](TarimKDS-Frontend/src/components/harita/TarlaHaritasi.tsx) |
| Tarla sınırı, merkez ve alan | Tarla sınırını kullanıcı haritaya çizer. Arayüz köşeleri enlem ve boylam olarak alır, merkez koordinatını ve yaklaşık alanı dekar cinsinden hesaplar. Köy veya mahalle önerisi, projedeki Lapseki bölge noktalarından en yakınına göre belirlenir. [Harita bileşeni](TarimKDS-Frontend/src/components/harita/TarlaHaritasi.tsx), [Lapseki verileri](TarimKDS-Frontend/src/data/lapsekiVerileri.ts) |
| Toprak | pH, organik madde yüzdesi ve toprak tekstürü kullanıcı tarafından girilir. Kullanıcı tahlilinin olmadığını da belirtebilir. Parsel kaydedilirse gönderilen toprak bilgileri PostgreSQL’de parsele bağlı tutulur. [Toprak modeli](TarimKDS/Dto/Toprak.cs), [Parsel eşleme](TarimKDS/Business/Mapping/ParselEsleme.cs) |
| Tarihsel iklim | Backend, parsel merkezinin koordinatlarını **Open-Meteo Archive API**’ye gönderir. 2021–2025 günlük verilerinden ortalama sıcaklık, günlük minimum sıcaklıkların ortalaması ve yıllık yağış hesaplanır. Mart ve nisanda minimum sıcaklığın 0 °C ve altına düştüğü günlerin yıllık ortalaması don riski sınıfını belirler. [İklim servisi](TarimKDS/Business/IklimServisi.cs) |
| Haftalık iklim grafiği | Backend, **Open-Meteo Forecast API**’den son altı gün ve bugünün günlük sıcaklık ve yağış değerlerini ister. Tarihsel veri ya da grafik verisi alınamadığında ilgili bölüm için kodda tanımlı Lapseki referans değerleri kullanılır. [İklim servisi](TarimKDS/Business/IklimServisi.cs) |
| Örnek parseller ve ürün kriterleri | Başlangıç JSON dosyası 6 örnek parsel, 5 bölge noktası ve şeftali, kiraz, üzüm, domates, biber ve fasulye için kriterler içerir. `seed` komutu parselleri ve kriterleri PostgreSQL’e ekler. Analiz sırasında kriterler veritabanından okunur. Yönetici bu değerleri güncelleyebilir. Bilimsel kaynakça başlangıç JSON’unda belirtilmediğinden bu eşikler proje kriterleri olarak değerlendirilmelidir. [Başlangıç verisi](TarimKDS/Api/ornek-veri.json), [Veri yükleme](TarimKDS/Api/BaslangicVerisi.cs) |
| Kullanıcı kimliği ve yetkiler | Google girişi **Firebase Authentication** üzerinden yapılır. Backend Firebase ID token’ını doğrular. ATKAS profili, rolü ve hesap durumu PostgreSQL’den yönetilir. İlk yönetici e-postası `Auth:AdminEmail` ayarından belirlenir. [Firebase doğrulaması](TarimKDS/Api/Configuration/FirebaseKimlikDogrulama.cs) |
| Mühendis görüşü | Ziraat mühendisi inceleme durumunu, görüş notunu ve varsa öncelikli ürünü girer. Görüş ilgili parsele bağlı kaydedilir. Yönetici kendi panelinden inceleme özetlerini görebilir. [Ziraat servisi](TarimKDS/Business/Concrete/ZiraatManager.cs) |

## Kullanılan teknolojiler

| Teknoloji | Projedeki görevi |
| --- | --- |
| **React, TypeScript, Tailwind CSS** | Harita, toprak formu, sonuç ekranı ve rol bazlı panelleri oluşturur. |
| **Vite ve Bun** | Vite geliştirme sunucusunu ve frontend derlemesini sağlar. Bun, proje kurulumunda paket ve komut çalıştırmak için kullanılır. Geliştirmede Vite, `/api` isteklerini `localhost:5080` adresine yönlendirir. |
| **Leaflet ve Leaflet Draw** | Harita katmanlarını gösterir ve parsel sınırının çizilmesini sağlar. |
| **Recharts ve pdfmake** | İklim ve analiz grafiklerini gösterir, PDF raporunu tarayıcıda oluşturur. |
| **C# ve ASP.NET Core 8** | JSON API’yi, istek doğrulamasını ve yetki kontrollerini çalıştırır. |
| **PostgreSQL, EF Core ve Npgsql** | PostgreSQL uygulama verisini saklar. Repository’ler EF Core üzerinden sorgu ve kayıt yapar. Npgsql, EF Core’un PostgreSQL sağlayıcısıdır. Migration dosyaları veritabanı şemasını yönetir. |
| **Firebase Authentication** | Google ile kimlik doğrulama ve API’ye gönderilen ID token’ı sağlar. |

Frontend bağımlılıkları [package.json](TarimKDS-Frontend/package.json) dosyasında, backend projeleri [TarimKDS.sln](TarimKDS/TarimKDS.sln) çözümündedir.

## Backend’de hangi kod nerede?

| Katman | Görevi |
| --- | --- |
| [Api/Controllers](TarimKDS/Api/Controllers) | İsteği karşılar, yetkiyi kontrol eder, ilgili servisi çağırır ve HTTP yanıtını döndürür. |
| [Dto](TarimKDS/Dto) | React ile API arasındaki istek ve yanıt alanlarını tanımlar. |
| [Business/Abstract](TarimKDS/Business/Abstract) ve [Business/Concrete](TarimKDS/Business/Concrete) | Servis arayüzlerini ve bunları uygulayan `Manager` sınıflarını içerir. Parsel sahipliği, kullanıcı rolleri ve analiz akışı burada ele alınır. |
| [Business/Validation](TarimKDS/Business/Validation) ve [Business/Mapping](TarimKDS/Business/Mapping) | İş kurallarına göre veriyi doğrular ve DTO ile veritabanı modeli arasında dönüşüm yapar. |
| [Data/Abstract](TarimKDS/Data/Abstract) ve [Data/Concrete](TarimKDS/Data/Concrete) | Repository arayüzlerini ve bunları EF Core ile uygulayan sınıfları içerir. |
| [Entity](TarimKDS/Entity), [TarimDb.cs](TarimKDS/Data/TarimDb.cs) ve [Migrations](TarimKDS/Data/Migrations) | Veritabanı modellerini, ilişkilerini ve şema geçmişini tanımlar. |

Bir tarla kaydı **React → POST /api/parseller → ParselController → IParselService / ParselManager → IParselRepository / EfParselRepository → PostgreSQL** yolunu izler. Servis, alan ve poligon gibi değerleri doğrular. Güncellemede parselin sahipliği kontrol edilir. API, kaydedilen parseli DTO olarak arayüze döndürür.

## Ürün analizi nasıl çalışıyor?

1. Arayüz parsel merkezini göndererek `GET /api/iklim` üzerinden iklim özetini alır.
2. `POST /api/analiz/degerlendir` çağrısında parsel, toprak ve varsa mevcut iklim özeti gönderilir. Özet gönderilmezse backend iklimi koordinatlardan alır.
3. Analiz servisi ürün kriterlerini repository’den okur. C# uygunluk motoru sıcaklık, yağış, don riski, pH, toprak tekstürü ve organik maddeyi ürün eşikleriyle karşılaştırır.
4. API her ürün için puanı, uygunluk düzeyini ve gerekçeleri döndürür. Tahlil yok olarak işaretlenmişse veya üç toprak alanı da boşsa sonuçlar `EksikVeri` durumuyla iklim değerlendirmesi ve tahlil uyarısı içerir.

Arayüz, API çağrısı başarısız olduğunda örnek parselleri veya varsayılan iklimi gösterebilir ve TypeScript uygunluk motoruyla değerlendirme üretebilir. Kayıt ve silme işlemleri için çalışan API ve geçerli oturum gerekir. [C# uygunluk motoru](TarimKDS/Business/Uygunluk.cs), [Frontend API servisi](TarimKDS-Frontend/src/services/apiServices.ts), [Yerel uygunluk motoru](TarimKDS-Frontend/src/engine/uygunlukMotoru.ts)

## Projenin geçmişi ve yerel çalışma

Önceki sürümde Express ve yerel JSON dosyaları kullanılıyordu. Mevcut sürümde React arayüzü ASP.NET Core API’ye bağlanıyor ve kayıtlar PostgreSQL’de tutuluyor. Eski JSON kayıtlarını taşımak için başlangıç verilerinden önce `import` komutu çalıştırılabiliyor.

Yerel API `http://localhost:5080` üzerinde çalışır. React derleme çıktısı varsa API arayüzü de aynı adresten sunabilir. Yerel Google girişinde kullanılan `localhost` alanının Firebase Authentication’da yetkili alanlar listesine eklenmiş olması gerekir. Kurulum, migration ve aktarım komutları [README.md](README.md) dosyasındadır.
