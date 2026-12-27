import { alanMetni } from '../../utils/haritaGeometri.ts';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileDown,
  Loader2,
  MapPin,
  Search,
  Sprout,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { LAPSEKI_BOLGELERI } from '../../data/lapsekiVerileri.ts';
import { AnalizService, ZiraatService } from '../../services/apiServices.ts';
import type {
  MuhendisIncelemeDurumu,
  ParselDto,
  UrunKriteriDto,
} from '../../types/tarim.ts';

interface ZiraatMuhendisiPaneliProps {
  parseller: ParselDto[];
  urunKriterleri: UrunKriteriDto[];
  onParselGuncellendi: (guncelParsel: ParselDto) => void;
  onHaritadaGoster: (parsel: ParselDto) => void;
}

const DURUM_SECENEKLERI: Array<{
  deger: MuhendisIncelemeDurumu;
  etiket: string;
  sinif: string;
}> = [
  {
    deger: 'Onaylandi',
    etiket: 'Onaylandı',
    sinif: 'border-[#B8DFB9] bg-[#ECF6EC] text-[#175923]',
  },
  {
    deger: 'Beklemede',
    etiket: 'İncelemede',
    sinif: 'border-[#F3D792] bg-[#FEF7E6] text-[#8A5300]',
  },
  {
    deger: 'TahlilTekrari',
    etiket: 'Tahlil Tekrarı',
    sinif: 'border-[#F2C4BE] bg-[#FDF0EE] text-[#9E2A1F]',
  },
];

function durumRozeti(durum?: MuhendisIncelemeDurumu) {
  switch (durum) {
    case 'Onaylandi':
      return {
        etiket: 'Mühendis Onaylı',
        metinSinif: 'text-[#175923]',
        Ikon: CheckCircle2,
      };
    case 'TahlilTekrari':
      return {
        etiket: 'Tahlil Tekrarı',
        metinSinif: 'text-[#9E2A1F]',
        Ikon: AlertTriangle,
      };
    case 'Beklemede':
    default:
      return {
        etiket: 'İnceleme Bekliyor',
        metinSinif: 'text-[#8A5300]',
        Ikon: Clock,
      };
  }
}

export function ZiraatMuhendisiPaneli({
  parseller,
  urunKriterleri,
  onParselGuncellendi,
  onHaritadaGoster,
}: ZiraatMuhendisiPaneliProps) {
  const [arama, setArama] = useState('');
  const [bolgeFiltresi, setBolgeFiltresi] = useState<string>('Tümü');
  const [durumFiltresi, setDurumFiltresi] = useState<string>('Tümü');
  const [seciliParselId, setSeciliParselId] = useState<number | null>(
    parseller[0]?.id ?? null
  );

  const [durum, setDurum] = useState<MuhendisIncelemeDurumu>('Onaylandi');
  const [oncelikliUrun, setOncelikliUrun] = useState<string>('Şeftali');
  const [gorusNotu, setGorusNotu] = useState<string>('');
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [pdfIndiriliyor, setPdfIndiriliyor] = useState(false);
  const [bilgiMesaji, setBilgiMesaji] = useState<string | null>(null);
  const [hataMesaji, setHataMesaji] = useState<string | null>(null);

  const filtrelenmisParseller = useMemo(() => {
    return parseller.filter((p) => {
      const mevcutDurum = p.muhendisIncelemesi?.durum ?? 'Beklemede';
      const bolgeUyumu =
        bolgeFiltresi === 'Tümü' || (p.koyMahalle || 'Lapseki') === bolgeFiltresi;
      const durumUyumu = durumFiltresi === 'Tümü' || mevcutDurum === durumFiltresi;
      const aranan = arama.trim().toLocaleLowerCase('tr-TR');
      const aramaUyumu =
        !aranan ||
        p.parselAdi.toLocaleLowerCase('tr-TR').includes(aranan) ||
        (p.koyMahalle ?? '').toLocaleLowerCase('tr-TR').includes(aranan) ||
        (p.sahipEposta ?? '').toLocaleLowerCase('tr-TR').includes(aranan);
      return bolgeUyumu && durumUyumu && aramaUyumu;
    });
  }, [parseller, bolgeFiltresi, durumFiltresi, arama]);

  const seciliParsel = useMemo(
    () =>
      filtrelenmisParseller.find((p) => p.id === seciliParselId) ??
      filtrelenmisParseller[0] ??
      null,
    [filtrelenmisParseller, seciliParselId]
  );

  useEffect(() => {
    if (!seciliParsel) return;
    setSeciliParselId(seciliParsel.id ?? null);
    setDurum(seciliParsel.muhendisIncelemesi?.durum ?? 'Onaylandi');
    setOncelikliUrun(
      seciliParsel.muhendisIncelemesi?.oncelikliUrun ??
        urunKriterleri[0]?.urunAdi ??
        'Şeftali'
    );
    setGorusNotu(seciliParsel.muhendisIncelemesi?.gorusNotu ?? '');
    setBilgiMesaji(null);
    setHataMesaji(null);
  }, [seciliParsel?.id, urunKriterleri]);

  const istatistikler = useMemo(() => {
    const toplam = parseller.length;
    const onayli = parseller.filter(
      (p) => p.muhendisIncelemesi?.durum === 'Onaylandi'
    ).length;
    const tahlilTekrari = parseller.filter(
      (p) => p.muhendisIncelemesi?.durum === 'TahlilTekrari'
    ).length;
    const bekleyen = toplam - onayli - tahlilTekrari;
    return { toplam, onayli, bekleyen, tahlilTekrari };
  }, [parseller]);

  async function handleIncelemeKaydet() {
    if (!seciliParsel?.id) return;
    if (!gorusNotu.trim()) {
      setHataMesaji('Lütfen çiftçinin göreceği saha görüş notunu yazın.');
      return;
    }

    setKaydediliyor(true);
    setBilgiMesaji(null);
    setHataMesaji(null);
    try {
      const guncel = await ZiraatService.incelemeKaydet({
        parselId: seciliParsel.id,
        durum,
        oncelikliUrun,
        gorusNotu: gorusNotu.trim(),
      });
      onParselGuncellendi(guncel);
      setBilgiMesaji('Mühendis değerlendirmesi tarla kaydına işlendi.');
    } catch (err) {
      setHataMesaji(err instanceof Error ? err.message : 'Kayıt başarısız.');
    } finally {
      setKaydediliyor(false);
    }
  }

  async function handleMuhendisPdfIndir() {
    if (!seciliParsel) return;
    setPdfIndiriliyor(true);
    setHataMesaji(null);
    try {
      const toprak = seciliParsel.toprak ?? {
        phDegeri: null,
        organikMaddeYuzdesi: null,
        toprakTeksturu: null,
        tahlilYok: true,
      };
      const [{ tarlaRaporuPdfIndir }, degerlendirme] = await Promise.all([
        import('../../utils/pdfRaporOlustur.ts'),
        AnalizService.degerlendir(seciliParsel, toprak, undefined, urunKriterleri),
      ]);
      await tarlaRaporuPdfIndir({
        parsel: seciliParsel,
        toprak,
        sonuc: degerlendirme,
      });
    } catch {
      setHataMesaji('PDF raporu oluşturulurken bir sorun oluştu.');
    } finally {
      setPdfIndiriliyor(false);
    }
  }

  return (
    <section
      aria-label="Ziraat Mühendisi Saha İnceleme Paneli"
      className="fixed [overflow-wrap:anywhere] inset-0 top-[calc(5.6rem+env(safe-area-inset-top))] z-[930] overflow-y-auto bg-[#F5F6F3] px-4 py-5 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:top-4 md:right-4 md:bottom-4 md:left-[110px] md:rounded-2xl md:border md:border-[#DCE1D6] md:px-6 md:py-6 md:pb-8 md:shadow-[0_12px_32px_-8px_rgba(28,38,29,0.16)]"
    >
      <div className="mx-auto max-w-7xl space-y-5">
        <header>
          <p className="text-xs font-semibold text-[#C2591A]">
            Saha İnceleme ve Teknik Onay
          </p>
          <h2 className="font-display mt-0.5 text-2xl font-bold tracking-tight text-[#1C261D]">
            Ziraat Mühendisi Paneli
          </h2>
          <p className="mt-1 text-sm text-[#58635A]">
            Lapseki parsellerinin toprak tahlil verilerini doğrulayın, öncelikli ürün
            tavsiyesi ve saha raporu ekleyin.
          </p>
        </header>

        {/* Özet Şerit */}
        <div className="grid grid-cols-2 divide-y divide-[#ECEFE9] rounded-xl border border-[#E0E4DA] bg-[#FFFFFF] lg:grid-cols-4 lg:divide-x lg:divide-y-0">
          <div className="px-4 py-3.5">
            <p className="text-xs font-medium text-[#58635A]">Toplam Tarla</p>
            <p className="font-metric mt-1 text-2xl font-bold text-[#1C261D]">
              {istatistikler.toplam}
            </p>
          </div>
          <div className="border-l border-[#ECEFE9] px-4 py-3.5 lg:border-l-0">
            <p className="text-xs font-medium text-[#175923]">Mühendis Onaylı</p>
            <p className="font-metric mt-1 text-2xl font-bold text-[#175923]">
              {istatistikler.onayli}
            </p>
          </div>
          <div className="px-4 py-3.5">
            <p className="text-xs font-medium text-[#8A5300]">İnceleme Bekleyen</p>
            <p className="font-metric mt-1 text-2xl font-bold text-[#8A5300]">
              {istatistikler.bekleyen}
            </p>
          </div>
          <div className="border-l border-[#ECEFE9] px-4 py-3.5 lg:border-l-0">
            <p className="text-xs font-medium text-[#9E2A1F]">Tahlil Tekrarı</p>
            <p className="font-metric mt-1 text-2xl font-bold text-[#9E2A1F]">
              {istatistikler.tahlilTekrari}
            </p>
          </div>
        </div>

        {/* Filtre Çubuğu */}
        <div className="flex flex-col gap-3 rounded-xl border border-[#E0E4DA] bg-[#FFFFFF] p-3 md:flex-row md:items-center">
          <div className="relative md:min-w-56 md:flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#58635A]"
              aria-hidden="true"
            />
            <input
              type="search" disabled={kaydediliyor} aria-label="Tarla, köy veya üretici ara"
              value={arama}
              onChange={(e) => setArama(e.target.value)}
              placeholder="Tarla adı, köy veya üretici e-postası ara..."
              className="h-10 w-full rounded-lg border border-[#D4D9CE] bg-[#F5F6F3] pr-3 pl-9 text-sm text-[#1C261D] placeholder:text-[#848E85] focus:border-[#1E4620] focus:bg-[#FFFFFF] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto md:max-w-[44%] pb-1">
            {['Tümü', ...LAPSEKI_BOLGELERI.map((b) => b.ad)].map((bolge) => (
              <button
                key={bolge} disabled={kaydediliyor} aria-pressed={bolgeFiltresi === bolge}
                type="button"
                onClick={() => setBolgeFiltresi(bolge)}
                className={`min-h-[38px] shrink-0 cursor-pointer rounded-lg px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                  bolgeFiltresi === bolge
                    ? 'bg-[#1E4620] text-[#FFFFFF]'
                    : 'bg-[#F5F6F3] text-[#58635A] hover:text-[#1C261D]'
                }`}
              >
                {bolge}
              </button>
            ))}
          </div>

          <select
            aria-label="İnceleme durumuna göre filtrele"
            disabled={kaydediliyor} value={durumFiltresi}
            onChange={(e) => setDurumFiltresi(e.target.value)}
            className="h-10 rounded-lg border border-[#D4D9CE] bg-[#FFFFFF] px-3 text-xs font-semibold text-[#1C261D] focus:border-[#1E4620] focus:outline-none"
          >
            <option value="Tümü">Tüm Durumlar</option>
            <option value="Beklemede">İnceleme Bekliyor</option>
            <option value="Onaylandi">Mühendis Onaylı</option>
            <option value="TahlilTekrari">Tahlil Tekrarı</option>
          </select>
        </div>

        {/* Ana İnceleme Alanı */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Sol: Parsel Listesi */}
          <div className="min-w-0 space-y-2 lg:col-span-5">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#435648]">
              <span role="status">{filtrelenmisParseller.length} / {parseller.length} tarla</span>
              {(arama || bolgeFiltresi !== 'Tümü' || durumFiltresi !== 'Tümü') && (
                <button type="button" disabled={kaydediliyor} className="min-h-9 rounded-lg border bg-white px-3"
                  onClick={() => { setArama(''); setBolgeFiltresi('Tümü'); setDurumFiltresi('Tümü'); }}>
                  Filtreleri temizle
                </button>
              )}
            </div>
            <div className="max-h-[35dvh] space-y-2 overflow-y-auto lg:max-h-[62dvh]">
              {filtrelenmisParseller.length === 0 ? (
                <div className="rounded-xl border border-[#E0E4DA] bg-[#FFFFFF] p-6 text-center text-sm text-[#58635A]">
                  Seçilen filtrelere uyan parsel bulunamadı.
                </div>
              ) : (
                filtrelenmisParseller.map((parsel) => {
                  const aktif = seciliParsel?.id === parsel.id;
                  const rozet = durumRozeti(parsel.muhendisIncelemesi?.durum);
                  const RozetIkon = rozet.Ikon;
                  return (
                    <button
                      key={parsel.id ?? parsel.parselAdi} disabled={kaydediliyor} aria-pressed={aktif}
                      type="button"
                      onClick={() => setSeciliParselId(parsel.id ?? null)}
                      className={`w-full cursor-pointer rounded-xl border p-4 text-left transition-colors ${
                        aktif
                          ? 'border-[#1E4620] bg-[#ECF6EC]/60'
                          : 'border-[#E0E4DA] bg-[#FFFFFF] hover:bg-[#FAFBF9]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-display truncate text-base font-bold text-[#1C261D]">
                            {parsel.parselAdi}
                          </p>
                          <p className="mt-0.5 text-xs text-[#58635A]">
                            {parsel.koyMahalle || 'Lapseki'}
                            {parsel.alanDekar
                              ? ` · ${alanMetni(parsel.alanDekar)}`
                              : ''}
                          </p>
                        </div>
                        <span
                          className={`inline-flex shrink-0 items-center gap-1 text-xs font-semibold whitespace-nowrap ${rozet.metinSinif}`}
                        >
                          <RozetIkon className="h-3.5 w-3.5" aria-hidden="true" />
                          {rozet.etiket}
                        </span>
                      </div>

                      <p className="mt-2.5 text-xs text-[#434E45]">
                        pH{' '}
                        <strong className="font-metric text-[#1C261D]">
                          {typeof parsel.toprak?.phDegeri === 'number'
                            ? parsel.toprak.phDegeri.toFixed(1)
                            : '—'}
                        </strong>{' '}
                        · Org. Madde{' '}
                        <strong className="font-metric text-[#1C261D]">
                          {typeof parsel.toprak?.organikMaddeYuzdesi === 'number'
                            ? `%${parsel.toprak.organikMaddeYuzdesi.toFixed(1)}`
                            : '—'}
                        </strong>{' '}
                        · {parsel.toprak?.toprakTeksturu || 'Belirtilmemiş'}
                      </p>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Sağ: Seçili Parsel İnceleme Formu */}
          <div className="lg:col-span-7">
            {seciliParsel ? (
              <div className="rounded-xl border border-[#E0E4DA] bg-[#FFFFFF] p-5 md:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#ECEFE9] pb-4">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#1C261D]">
                      {seciliParsel.parselAdi}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#58635A]">
                      {seciliParsel.koyMahalle || 'Lapseki'}
                      {seciliParsel.alanDekar
                        ? ` · ${alanMetni(seciliParsel.alanDekar)}`
                        : ''}
                      {seciliParsel.sahipEposta ? ` · ${seciliParsel.sahipEposta}` : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={pdfIndiriliyor}
                      onClick={() => void handleMuhendisPdfIndir()}
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#C2591A] px-3.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#A64A13] disabled:opacity-75"
                    >
                      {pdfIndiriliyor ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      Raporu İndir
                    </button>
                    <button
                      type="button"
                      onClick={() => onHaritadaGoster(seciliParsel)}
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#D4D9CE] bg-[#F5F6F3] px-3.5 text-xs font-semibold text-[#1C261D] transition-colors hover:bg-[#ECEFE9]"
                    >
                      <MapPin className="h-3.5 w-3.5 text-[#C2591A]" aria-hidden="true" />
                      Haritada Gör
                    </button>
                  </div>
                </div>

                {/* Toprak Özeti */}
                <div className="mt-4 grid grid-cols-3 divide-x divide-[#ECEFE9] rounded-xl border border-[#E0E4DA] bg-[#F5F6F3]">
                  <div className="px-3.5 py-2.5">
                    <p className="text-xs text-[#58635A]">Toprak pH</p>
                    <p className="font-metric mt-0.5 text-base font-bold text-[#1C261D]">
                      {typeof seciliParsel.toprak?.phDegeri === 'number'
                        ? seciliParsel.toprak.phDegeri.toFixed(1)
                        : 'Eksik'}
                    </p>
                  </div>
                  <div className="px-3.5 py-2.5">
                    <p className="text-xs text-[#58635A]">Organik Madde</p>
                    <p className="font-metric mt-0.5 text-base font-bold text-[#1C261D]">
                      {typeof seciliParsel.toprak?.organikMaddeYuzdesi === 'number'
                        ? `%${seciliParsel.toprak.organikMaddeYuzdesi.toFixed(1)}`
                        : 'Eksik'}
                    </p>
                  </div>
                  <div className="px-3.5 py-2.5">
                    <p className="text-xs text-[#58635A]">Toprağın Cinsi</p>
                    <p className="font-display mt-0.5 truncate text-base font-bold text-[#1C261D]">
                      {seciliParsel.toprak?.toprakTeksturu || 'Belirtilmedi'}
                    </p>
                  </div>
                </div>

                {/* Durum Seçimi */}
                <div className="mt-5 space-y-2">
                  <span className="font-display block text-sm font-semibold text-[#1C261D]">
                    İnceleme Kararı
                  </span>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {DURUM_SECENEKLERI.map((secenek) => {
                      const secili = durum === secenek.deger;
                      return (
                        <button
                          key={secenek.deger} disabled={kaydediliyor} aria-pressed={secili}
                          type="button"
                          onClick={() => setDurum(secenek.deger)}
                          className={`min-h-[44px] cursor-pointer rounded-lg border px-3 text-xs font-semibold transition-colors ${
                            secili
                              ? `${secenek.sinif} ring-1 ring-[#1E4620]/30`
                              : 'border-[#E0E4DA] bg-[#FFFFFF] text-[#1C261D] hover:bg-[#F5F6F3]'
                          }`}
                        >
                          {secenek.etiket}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Öncelikli Ürün Seçimi */}
                <div className="mt-5 space-y-2">
                  <span className="font-display block text-sm font-semibold text-[#1C261D]">
                    Öncelikli Ürün Tavsiyesi
                  </span>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {urunKriterleri.map((urun) => {
                      const secili = oncelikliUrun === urun.urunAdi;
                      return (
                        <button
                          key={urun.urunAdi} disabled={kaydediliyor} aria-pressed={secili}
                          type="button"
                          onClick={() => setOncelikliUrun(urun.urunAdi)}
                          className={`flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                            secili
                              ? 'border-[#1E4620] bg-[#1E4620] text-[#FFFFFF]'
                              : 'border-[#E0E4DA] bg-[#FFFFFF] text-[#1C261D] hover:bg-[#F5F6F3]'
                          }`}
                        >
                          <Sprout className="h-3.5 w-3.5" aria-hidden="true" />
                          {urun.urunAdi}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Görüş Notu */}
                <div className="mt-5 space-y-1.5">
                  <label
                    htmlFor="muhendis-gorus-notu"
                    className="font-display block text-sm font-semibold text-[#1C261D]"
                  >
                    Saha Görüş Notu
                  </label>
                  <textarea
                    id="muhendis-gorus-notu"
                    rows={4}
                    disabled={kaydediliyor} value={gorusNotu}
                    onChange={(e) => setGorusNotu(e.target.value)}
                    placeholder="Örn: Toprak pH ve drenaj durumu şeftali fidanı için uygundur. Dikim öncesi dekara 2 ton yanmış ahır gübresi önerilir."
                    className="w-full rounded-lg border border-[#D4D9CE] bg-[#FFFFFF] p-3 text-sm leading-relaxed text-[#1C261D] placeholder:text-[#848E85] focus:border-[#1E4620] focus:outline-none"
                  />
                </div>

                {hataMesaji && (
                  <p
                    role="alert"
                    className="mt-3 rounded-lg border border-[#F2C4BE] bg-[#FDF0EE] px-3.5 py-2.5 text-xs font-medium text-[#9E2A1F]"
                  >
                    {hataMesaji}
                  </p>
                )}
                {bilgiMesaji && (
                  <p
                    role="status"
                    className="mt-3 rounded-lg border border-[#B8DFB9] bg-[#ECF6EC] px-3.5 py-2.5 text-xs font-semibold text-[#175923]"
                  >
                    {bilgiMesaji}
                  </p>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#ECEFE9] pt-4">
                  <p className="text-xs text-[#58635A]">
                    {seciliParsel.muhendisIncelemesi
                      ? `Son değerlendirme: ${seciliParsel.muhendisIncelemesi.muhendisAdSoyad} (${seciliParsel.muhendisIncelemesi.guncellemeTarihi})`
                      : 'Bu parsel henüz mühendis tarafından incelenmedi.'}
                  </p>
                  <button
                    type="button"
                    disabled={kaydediliyor}
                    onClick={() => void handleIncelemeKaydet()}
                    className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-[#1E4620] px-5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#153317] disabled:cursor-wait disabled:opacity-75"
                  >
                    {kaydediliyor ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <ClipboardCheck className="h-4 w-4 text-[#F3D792]" aria-hidden="true" />
                    )}
                    <span>Görüşü Kaydet</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-[#E0E4DA] bg-[#FFFFFF] p-8 text-center text-sm text-[#58635A]">
                İncelemek için soldaki listeden bir tarla seçin.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
