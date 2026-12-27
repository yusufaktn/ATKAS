# ATKAS Git stratejisi

[Ortak kurallar](../AGENTS.md) · [Katkı](../CONTRIBUTING.md) · [Görevler](GOREV-TAKIBI.md)

## Günlük çalışma

- Tek yerel çalışma ağacı ATKAS ve tek yerel dal main. İşe git status --short --branch ile başla. Kullanıcı değişikliklerini koru.
- Görev numarasını kaydet, kapsamı ve kabul testini yaz. Aynı göreve ait değişiklikleri inceleyip küçük commit’ler oluştur. Örnek commit mesajı `feat: ATK-006 besin miktarını parsel alanıyla hesapla`.
- git diff --check ve git diff --cached --check ile farkları denetle. [Test planını](TEST-PLANI.md) çalıştır. Her görevin doğrulama durumunu ayrı kaydet.
- Kalıcı develop dalı ve her görev için yeni çalışma klasörü oluşturma. Ek izolasyon gerekiyorsa ekiple koordine et.

## GitHub ile eşitleme

Yerel birleşim d31be65, uzak main için son doğrulanan taban 78c585f. Yerel birleşim uzak PR’ların durumunu değiştirmez. Ağ bağlantısı geldiğinde önce git fetch origin çalıştır ve git log --left-right --oneline origin/main...main ile iki tarafı karşılaştır. Uzakta yeni commit varsa değişiklikleri koruyarak bütünleştir ve yeniden test et.

[CI #3](https://github.com/yusufaktn/ATKAS/pull/3), [.NET #1](https://github.com/yusufaktn/ATKAS/pull/1) ve [kurallar #4](https://github.com/yusufaktn/ATKAS/pull/4) uzak main’de karşılıkları doğrulanana kadar açık tutulur. #4 açıklamasına göre önce #3 birleştirilir. Sonraki teslimde zaten alınmış işleri tekrar gönderme. [V10 #2](https://github.com/yusufaktn/ATKAS/pull/2) yalnızca kaynak referansıdır. Toplu değişikliği birleştirme veya kaynak dalını silme.

GitHub’a teslim gerektiğinde inceleme için kısa ömürlü bir teslim dalı kullan. Doğrudan main’e gönderme veya geçmişi zorla değiştirme. Teslimin kapsamını ve bağımsız test sonuçlarını PR’da belirt. Birleştiği doğrulanan ve değişiklik içermeyen geçici çalışma ağaçlarını ve dalları kaldır.

## Birleşim kaydı

.NET tabanı 196fb24, kurallar c232e10, CI 218b499, plan 0497632 ve yedi görev commit’i yerel main geçmişindedir. Eski görev belgelerindeki commit kimlikleri geçmişi incelemek içindir. Yeni çalışmaya eski dal uçlarından başlama.
