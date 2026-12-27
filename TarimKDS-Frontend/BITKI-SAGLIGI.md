# Bitki sağlığı fotoğraf incelemesi

Kontrol panelinde Kataloglar üzerinden Bitki sağlığı · Fotoğraf sayfasına geçin. Ürün seçilip fotoğraf yüklendiğinde cihazda karşılaştırma otomatik başlar. Kullanıcı gözlemi ve tarla kaydı zorunlu değildir. İnceleme tarayıcıda çalışır. Konum, fotoğraf ve not herhangi bir model sağlayıcısına gönderilmez. Sunucuda gözlem defteri hizmeti mevcutsa ayrı kaydetme düğmesi kendi parseline kayıt yapar.

## Kurulum

Mevcut Bun kilit dosyasıyla `bun install --frozen-lockfile` ve `bun run build` çalıştırın. ONNX Runtime Web 1.22.0 yalnızca fotoğraf incelemesi açıldığında yüklenir. WebAssembly SIMD desteği gerekir. Vite modeli ve örnek dizinini `src/assets/saglik` üzerinden sunar. Dağıtımda derlenmiş JavaScript, WASM ve varlık klasörü birlikte güncellenmelidir. Harici model anahtarı gerekmez.

## Veriler ve sınırlar

- [DINOv2 Small](https://huggingface.co/Xenova/dinov2-small/tree/main/onnx) dosyası `model_quantized.onnx` değiştirilmeden `dinov2.bin` adıyla paketlenmiştir. Modelin lisansı Apache 2.0, çalışma ortamının lisansı MIT. Lisans metinleri modelin yanındadır.
- Yerel rehberdeki 4.278 fotoğrafa ek olarak [PlantVillage](https://github.com/spMohanty/PlantVillage-Dataset/tree/7f7ecc7e1eaca78107e3affe7cb5abd9427e139a/raw/color) renkli yaprak veri kümesinin 26 sorun sınıfından sınıf başına 16 görüntü ve 12 healthy sınıfından sınıf başına 16 görüntü sayısal karşılaştırma amacıyla kullanılmıştır. Hughes ve Salathé, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Bu veriden türetilen özellikler aynı lisansla sunulur. Ek kartlarda yer alan 12 fotoğrafın doğrudan kaynak adresleri dizinde bulunur.
- Sağlıklı karşılaştırması elma, yaban mersini, kiraz, mısır, üzüm, şeftali, biber, patates, ahududu, soya, çilek ve domatesle sınırlıdır. Eğitim görüntülerinin ışık ve arka plan koşulları gerçek tarla fotoğraflarından farklıdır. Benzerlik puanları hastalık olasılığı olarak yorumlanamaz.
- `vektor.bin` her fotoğraf için 384 işaretli bayt içerir. Satır sırası `dizin.json` içindeki etiket dizisidir. Referanslar 224 × 224 RGB olarak ImageNet ortalama ve standart sapması ile normalize edilmiştir. Son katmanın ilk belirtecinin vektörü en büyük mutlak bileşen 125 olacak şekilde ölçeklenip yuvarlanmıştır. Sorgu aynı giriş dönüşümü ve kosinüs benzerliği kullanır. Rehber fotoğrafları değiştirilince dizini ve vektörleri birlikte yenileyin.
- Belirsiz sonuç, şikâyetle çelişen sağlıklı görünüm ve besin sorunu halinde otomatik ilaç adayı gösterilmez. Eşikler tarımsal doğrulama çalışmasının yerini tutmaz. Bitki sağlığı ve gerçek ilaç ihtiyacı yetkili uzman tarafından değerlendirilmelidir.

## Ürün kataloğu

Katalog güncellendiğinde frontend dizininden `node scripts/saglikHedefleri.mjs` çalıştırın. Ürünlerin ayrı bitki ve zararlı listelerinin çapraz çarpımı kullanılmaz. Eşleşmeler arşivdeki tablo satırından veya bitki hücresinin açık satır kapsamından gelir. Ürünlerin güncel ruhsatı otomatik doğrulanmaz. Kullanıcının uzmanla görüştüğüne ilişkin beyanı, elektronik reçete veya yetki doğrulaması değildir. [Bakanlık BKÜ](https://bku.tarimorman.gov.tr/) ve [B-Reçete](https://bitkirecete.tarimorman.gov.tr/) bilgileri ayrıca kontrol edilmelidir.

`node --test tests/*.test.mjs` ile veri tutarlılığını ve belirsizlik kurallarını denetleyin. Bir değişikliği geri alırken model, dizin, istemci ve Bun kilit dosyasını birlikte önceki sürüme döndürün. Kullanıcı veritabanında bu özellik için değişiklik yoktur.
