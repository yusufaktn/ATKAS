# PR taslağı · Tarla özellikleri ve kabul kontrolleri

## Kapsam

- ATK-009 kişisel takvim ve ATK-007 defter entegrasyonu. 321389a üzerine cf8ebaa ile eş zamanlı kayıt, yıl geçişi ve iki hesaplı API testi eklendi.
- ATK-015 uydu analizi. afc7141 üzerine 6775390 ile sorgu, sahiplik, geometri ve alan kontrolleri Business katmanına taşındı. API mevcut Python çağrısını ve HTTP yanıtlarını yönetir. Geçersiz ve kendini kesen sınırlar reddedilir.
- ATK-019 tarla dijital ikizi 26d8152 ile ekili ürün ve öneri durumlarını ayırır. ATK-020 akıllı katalog 09a0709 ile seçilen ürünü izler. Boş tarlada otomatik ürün kataloğu açılmaz.
- ATK-014 cihazda görsel ön inceleme 7a241d7 ile eklendi. [Model kurulumu ve sınırlamalar](../TarimKDS-Frontend/BITKI-SAGLIGI.md) geçerlidir. Sunucuda gözlem depolama kararı ayrı izlenir.

## İnceleme ve teslim

[API sözleşmeleri](API-SOZLESMELERI.md) ve [doğrulama sonuçları](TEST-PLANI.md) birlikte incelenmeli. Yerel 321389a ile uzak 78c585f arasında başlangıçta 59 commit ve 12.118 dosyalık fark vardı. Dosya sayısının yaklaşık %97’si katalog ve rehber görsel dizinlerindeydi. Bu oran dosya boyutunu göstermez. Bu düzeltme turunu incelemek için `git diff 321389a..HEAD` kullanın.

[Git stratejisi](GIT-STRATEJISI.md) uyarınca teslimden önce origin yenilenmeli. #3 ve #4 sırası ile #1 altyapısının hedef dalda bulunması doğrulanmalı. #2 yalnızca referanstır. İlgili taban değişiklikleri hedefte yoksa önce bağımlılıklar teslim edilmeli. Yalnızca eksik kapsam kısa ömürlü teslim dalında yeniden test edilerek ekip incelemesine açılmalı. Bu belge yerel taslaktır.

## Risk ve geri dönüş

Takvim tarihleri tahmindir. Cihaz bildirimi için izin ve açık uygulama gerekir. Canlı uydu kimlik bilgileriyle uçtan uca doğrulama, 504 senaryosu ve tüm rol ekranları açık kalır. Büyük istemci paketleri için Vite uyarısı sürer.

Bu düzeltme turu şema değiştirmez. Uydu ayrıştırmasını geri almak gerekirse 6775390 için ayrı bir geri alma commit’i hazırlayın ve API testini tekrarlayın. Özelliklerin önceki sürümüne dönüşte veritabanını önce yedekleyin. Yeni alanlar boş olabilir. Önce uyumlu uygulama sürümüne dönün. Takvim ve ikiz verileri dışa aktarılmadan kolonları düşüren migration geri dönüşlerini çalıştırmayın.
