# Entegrasyon takibi

Önce [kuralları](../AGENTS.md) ve [Git düzenini](GIT-STRATEJISI.md) kontrol et. İlk yedi görev ve sonraki geliştirmeler aşağıda izlenir. Doğrulama durumu test sütunundadır. Kalan görevlerde bağımlılığın kabul kontrollerini tamamla. Başlarken ve teslimde satırı güncelle. PR açıldığında bağlantıyı ekle.

| Görev | Yerel dal | Bağımlılık | Durum | Test | PR |
|---|---|---|---|---|---|
| [ATK-001 Ana sayfa](gorevler/ATK-001-ana-sayfa.md) | main | — | Yerel main’de · 8996efc | 6 Node ✓ · tarayıcı bekliyor | [Taslak](gorevler/ATK-001-ana-sayfa.md#pr-taslağı) |
| [ATK-002 Makine kataloğu](gorevler/ATK-002-makine-katalogu.md) | main | — | Yerel main’de · 9fe6ab3 | 6 Node ✓ · tarayıcı bekliyor | [Taslak](gorevler/ATK-002-makine-katalogu.md#pr-taslağı) |
| [ATK-003 Bilgi bankası](gorevler/ATK-003-bilgi-bankasi.md) | main | — | Yerel main’de · a7a48c8 | 6 Node ✓ · tarayıcı bekliyor | [Taslak](gorevler/ATK-003-bilgi-bankasi.md#pr-taslağı) |
| [ATK-004 CBS sınır doğrulama](gorevler/ATK-004-cbs-dogrulama.md) | main | — | Yerel main’de · cbcf051 | 4 Node ✓ · API bekliyor | [Taslak](gorevler/ATK-004-cbs-dogrulama.md#pr-taslağı) |
| [ATK-005 Toprak ön inceleme](gorevler/ATK-005-toprak-on-inceleme.md) | main | — | Yerel main’de · 7daf96c | 7 Node ✓ · API bekliyor | [Taslak](gorevler/ATK-005-toprak-on-inceleme.md#pr-taslağı) |
| [ATK-006 Besin takvimi](gorevler/ATK-006-besin-takvimi.md) | main | 005 | Bağımlılık bekliyor | — | — |
| [ATK-007 Tarla defteri](gorevler/ATK-007-tarla-defteri.md) | main | — | Yerel main’de · 863cab8 | 4 Node ✓ · iki hesapla gider ve silme kontrolü ✓ | [Taslak](gorevler/ATK-007-tarla-defteri.md#pr-taslağı) |
| [ATK-008 Ekonomi karşılaştırması](gorevler/ATK-008-ekonomi-karsilastirma.md) | main | 007 | Bağımlılık bekliyor | — | — |
| [ATK-009 Üretim takvimi](gorevler/ATK-009-uretim-takvimi.md) | main | 007 | Yerel main · 321389a, cf8ebaa | 8 Node ve eş zamanlı API kaydı ✓ | [Taslak](PR-TARLA.md) |
| [ATK-010 Üretim paneli](gorevler/ATK-010-uretim-paneli.md) | main | 007, 009 | Bağımlılık bekliyor | — | — |
| [ATK-011 Hava uyarıları](gorevler/ATK-011-hava-uyarilari.md) | main | — | Yerel main’de · e319818 | 4 Node ✓ · API bekliyor | [Taslak](gorevler/ATK-011-hava-uyarilari.md#pr-taslağı) |
| [ATK-012 Sulama planı](gorevler/ATK-012-sulama-plani.md) | main | 005, 011 | Bağımlılık bekliyor | — | — |
| [ATK-013 Bitki gözlemleri](gorevler/ATK-013-bitki-gozlemleri.md) | main | Depolama kararı | Ekip kararı bekliyor | — | — |
| [ATK-014 Görsel ön inceleme](gorevler/ATK-014-gorsel-on-inceleme.md) | main | 013 | Cihazda ön inceleme · 7a241d7 | Gözlem kaydı ve parsel değiştirme kabulü açık | [Taslak](PR-TARLA.md) |
| [ATK-015 Uydu analizi](gorevler/ATK-015-uydu-analizi.md) | main | 004, sağlayıcı kararı | Yerel main · afc7141, 6775390 | 10 .NET testi, izin ve 503 ✓ · canlı sağlayıcı ve zaman aşımı açık | [Taslak](PR-TARLA.md) |
| [ATK-016 Uydu ürün katmanı](gorevler/ATK-016-uydu-urun-katmani.md) | main | 015 | Bağımlılık bekliyor | — | — |
| [ATK-017 Tarla raporu](gorevler/ATK-017-tarla-raporu.md) | main | 006, 010, 012, 013, 015 | Bağımlılık bekliyor | — | — |
| [ATK-018 Tarla asistanı](gorevler/ATK-018-tarla-asistani.md) | main | 010, 013, sağlayıcı kararı | Bağımlılık bekliyor | — | — |
| [ATK-019 Tarla dijital ikizi](PR-TARLA.md) | main | 004 | Yerel main · 26d8152 | Ekim bilgisi ve ikinci hesap ✓ | [Taslak](PR-TARLA.md) |
| [ATK-020 Tarlaya özel katalog](PR-TARLA.md) | main | 019 | Yerel main · 09a0709 | tarlaKatalogu.test.mjs ✓ | [Taslak](PR-TARLA.md) |
