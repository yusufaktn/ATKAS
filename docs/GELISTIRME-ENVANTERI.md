# V10.4 kaynak eşlemesi

78c585f → 25b77a8. Yollar TarimKDS-Frontend altında. Numaralar [görevleri](GOREV-TAKIBI.md) gösterir. Bir eşleme teslim anlamına gelmez.

| Kaynak | ATK | İşlem |
|---|---|---|
| index.html | 001 | Davranışı uyarla |
| package-lock.json | - | Taşıma, Bun korunur |
| package.json | - | Taşıma, Bun korunur |
| public/ak7/h0.webp | 001 | Davranışı uyarla |
| public/ak7/h1.webp | 001 | Davranışı uyarla |
| public/ak7/h2.webp | 001 | Davranışı uyarla |
| public/ak7/logo.webp | 001 | Davranışı uyarla |
| public/ak7/ova.webp | 001 | Davranışı uyarla |
| public/atkas-bilgi-bankasi.json | 003 | Davranışı uyarla |
| scripts/atkas_uydu.py | 015 | Sağlayıcı kararı bekle |
| server.ts | 004/007/010/013/015 | Business ve Data içinde yeniden yaz |
| src/Anasayfa.tsx | 001 | Davranışı uyarla |
| src/App.tsx | 001/010 | Mevcut akışla birleştir |
| src/AtkasCbsServer.ts | 004 | Business ve Data içinde yeniden yaz |
| src/AtkasDefterServer.ts | 007 | Business ve Data içinde yeniden yaz |
| src/AtkasEkonomiPaneli.tsx | 007/008 | Davranışı uyarla |
| src/AtkasSaglikPaneli.tsx | 013/014 | Davranışı uyarla |
| src/AtkasSaglikServer.ts | 013/014 | Business ve Data içinde yeniden yaz |
| src/AtkasTarlaPaneli.tsx | 010 | Davranışı uyarla |
| src/AtkasUyduPaneli.tsx | 015 | Sağlayıcı kararı bekle |
| src/AtkasUyduServer.ts | 015 | Sağlayıcı kararı bekle |
| src/AtkasUyduUrun.ts | 016 | Sağlayıcı kararı bekle |
| src/MakineFotograflari.tsx | 002 | Davranışı uyarla |
| src/MakineKatalog.tsx | 002 | Davranışı uyarla |
| src/Maps9.tsx | 004 | Davranışı uyarla |
| src/Panel8.tsx | 005 | Davranışı uyarla |
| src/Pro9.tsx | 010/011/018 | Davranışı uyarla |
| src/Pro9Server.ts | 010/018 | Business ve Data içinde yeniden yaz |
| src/Report9.ts | 017 | Davranışı uyarla |
| src/Season9.tsx | 009 | Davranışı uyarla |
| src/Toprak8.ts | 005 | Davranışı uyarla |
| src/Water9.tsx | 012 | Davranışı uyarla |
| src/atkas-ana7.css | 001 | Davranışı uyarla |
| src/atkas-makine.css | 002 | Davranışı uyarla |
| src/atkasEkonomi.ts | 008 | Davranışı uyarla |
| src/components/harita/TarlaHaritasi.tsx | 004 | Mevcut akışla birleştir |
| src/components/layout/LapsekiYerSecici.tsx | 004 | Davranışı uyarla |
| src/components/layout/YuzenNavbar.tsx | 001 | Mevcut akışla birleştir |
| src/components/ortak/BesinDongusuGrafigi.tsx | 006 | Davranışı uyarla |
| src/components/rehber/AdimAnalizSonuclari.tsx | 005 | Mevcut akışla birleştir |
| src/components/rehber/AdimToprakTahlili.tsx | 005 | Davranışı uyarla |
| src/components/rehber/AtkasTarlaKosullari.tsx | 005 | Davranışı uyarla |
| src/components/rehber/RehberPaneli.tsx | 005 | Davranışı uyarla |
| src/engine/atkasOnDegerlendirme.ts | 005 | Business ve Data içinde yeniden yaz |
| src/engine/gubrelemeMotoru.ts | 006 | Davranışı uyarla |
| src/engine/uygunlukMotoru.ts | 005 | Mevcut akışla birleştir |
| src/hooks/useTarlaCalismaAlani.ts | 004/005 | Mevcut akışla birleştir |
| src/logic9.ts | 009/010/011/012 | Davranışı uyarla |
| src/pro9.css | 010/012 | Davranışı uyarla |
| src/services/apiServices.ts | 004/007/010/013/015 | Mevcut akışla birleştir |
| src/types/tarim.ts | 004/005/007 | Mevcut akışla birleştir |
| src/utils/atkasTarlaYazdir.ts | 017 | Davranışı uyarla |

## Yerel arşiv

ZIP ile açılan 59 dosya bayt düzeyinde aynı. Satır sonları normalize edildiğinde PR ile yedi fark var. Anasayfa katalog bağlantısı, ekonomi, sağlık, uydu ve Panel8 görünüm değişiklikleri, pro9.css ve Water9 sulama akışı iki sürümden karşılaştırılacak. PR görselleri, katalog, bilgi bankası ve uydu betiği için ayrıca incelenir.

## Kurulum betikleri

Betikler çalıştırılmaz. İsim ve yazma hedeflerine göre aşağıdaki akışlarda referans olarak incelenir. Kapanışta betiğe özgü davranışın karşılığını da doğrula.

| Betik | ATK | Kodda başvurulan kaynaklar |
|---|---|---|
| atkas-anasayfa-kur.cjs | 001 | App.tsx, Anasayfa.tsx |
| atkas-anasayfa-v7-kur.cjs | 001 | Anasayfa.tsx, atkas-ana7.css, App.tsx |
| atkas-bitki-sagligi-v4-kur.cjs | 013/014 | package.json, server.ts, AtkasDefterServer.ts, AtkasSaglikServer.ts, res.json, apiServices.ts, AtkasTarlaPaneli.tsx, AtkasEkonomiPaneli.tsx, AtkasSaglikPaneli.tsx, tarim.ts |
| atkas-cbs-onizleme-duzelt.cjs | 004 | AtkasCbsServer.ts, server.ts, TarlaHaritasi.tsx |
| atkas-ekonomi-muhasebe-v3-kur.cjs | 007/008 | package.json, server.ts, AtkasUyduUrun.ts, AtkasDefterServer.ts, res.json, apiServices.ts, AtkasTarlaPaneli.tsx, AtkasTarlaKosullari.tsx, AtkasEkonomiPaneli.tsx, atkasOnDegerlendirme.ts |
| atkas-fotograf-buton-duzelt.cjs | 013 | MakineFotograflari.tsx |
| atkas-gemini-400-duzelt.cjs | 014 | AtkasSaglikServer.ts, res.json |
| atkas-guvenilir-pilot-v2-kur.cjs | 004/005 | package.json, tarim.ts, server.ts, AtkasCbsServer.ts, AtkasUyduUrun.ts, res.json, TarlaHaritasi.tsx, useTarlaCalismaAlani.ts, uygunlukMotoru.ts, lapsekiVerileri.ts |
| atkas-harita-buton-duzelt.cjs | 004 | App.tsx |
| atkas-lapseki-cbs-kur.cjs | 004 | r.json, package.json, topo.json, lapseki-yerlesimler.json, AtkasCbsServer.ts, onayli-tarim-kaynak.json, LapsekiYerSecici.tsx, tarim.ts, BesinDongusuGrafigi.tsx, server.ts |
| atkas-logo-v71.cjs | 001 | YuzenNavbar.tsx |
| atkas-makine-fotograf-kur.cjs | 002 | MakineKatalog.tsx, MakineFotograflari.tsx, r.json, atkas-makine.css |
| atkas-makine-fotograf-v103-kur.cjs | 002 | MakineFotograflari.tsx, r.json |
| atkas-makine-fotograf-v104-kur.cjs | 002 | MakineFotograflari.tsx, r.json |
| atkas-makine-katalog-kur.cjs | 002 | Anasayfa.tsx, MakineKatalog.tsx, atkas-makine.css |
| atkas-tarla-paneli-kur.cjs | 010 | App.tsx, AtkasTarlaPaneli.tsx, atkas-bilgi-bankasi.json, tarim.ts, r.json |
| atkas-toprak-v8-kur.cjs | 005 | tarim.ts, server.ts, AdimToprakTahlili.tsx, Panel8.tsx, atkasOnDegerlendirme.ts, Toprak8.ts, AtkasTarlaPaneli.tsx, AtkasTarlaKosullari.tsx, lapsekiVerileri.ts, App.tsx |
| atkas-uydu-v5-kur.cjs | 015 | package.json, server.ts, AtkasSaglikServer.ts, AtkasUyduServer.ts, res.json, apiServices.ts, AtkasTarlaPaneli.tsx, AtkasSaglikPaneli.tsx, AtkasUyduPaneli.tsx, atkas_uydu.py |
| atkas-v10-kur.cjs | 010/012 | Water9.tsx, AtkasEkonomiPaneli.tsx, AtkasSaglikPaneli.tsx, AtkasUyduPaneli.tsx, Panel8.tsx, pro9.css |
| atkas-v6-kur.cjs | 001/010 | AtkasEkonomiPaneli.tsx, AtkasUyduPaneli.tsx, BesinDongusuGrafigi.tsx, tarim.ts |
| atkas-v9-kur.cjs | 009–012/017/018 | App.tsx, AtkasTarlaPaneli.tsx, Pro9.tsx, AtkasEkonomiPaneli.tsx, Anasayfa.tsx, apiServices.ts, r.json, AtkasDefterServer.ts, server.ts, AtkasUyduServer.ts |
| atkas-v91-kisayol.cjs | 010 | Pro9.tsx |
