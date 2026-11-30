import {
  BarChart3,
  Check,
  Loader2,
  Plus,
  Save,
  ShieldCheck,
  Sprout,
  Users,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AdminService } from '../../services/apiServices.ts';
import type {
  KullaniciProfilDto,
  KullaniciRolu,
  ParselDto,
  UrunKriteriDto,
} from '../../types/tarim.ts';

interface AdminPaneliProps {
  parseller: ParselDto[];
  urunKriterleri: UrunKriteriDto[];
  aktifKullaniciId: string;
  onKriterGuncellendi: (guncelListe: UrunKriteriDto[]) => void;
}

type AdminSekme = 'ozet' | 'kullanicilar' | 'kriterler';

const ROL_SECENEKLERI: Array<{ deger: KullaniciRolu; etiket: string }> = [
  { deger: 'ciftci', etiket: 'Çiftçi' },
  { deger: 'ziraat_muhendisi', etiket: 'Ziraat Mühendisi' },
  { deger: 'admin', etiket: 'Admin' },
];

export function AdminPaneli({
  parseller,
  urunKriterleri,
  aktifKullaniciId,
  onKriterGuncellendi,
}: AdminPaneliProps) {
  const [sekme, setSekme] = useState<AdminSekme>('ozet');
  const [kullanicilar, setKullanicilar] = useState<KullaniciProfilDto[]>([]);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  const [bilgi, setBilgi] = useState<string | null>(null);

  const [yeniAdSoyad, setYeniAdSoyad] = useState('');
  const [yeniEposta, setYeniEposta] = useState('');
  const [yeniRol, setYeniRol] = useState<KullaniciRolu>('ziraat_muhendisi');
  const [ekleniyor, setEkleniyor] = useState(false);

  const [kriterTaslaklari, setKriterTaslaklari] = useState<UrunKriteriDto[]>(urunKriterleri);
  const [kaydedilenUrun, setKaydedilenUrun] = useState<string | null>(null);

  useEffect(() => {
    setKriterTaslaklari(urunKriterleri);
  }, [urunKriterleri]);

  useEffect(() => {
    setYukleniyor(true);
    setHata(null);
    AdminService.kullanicilariGetir()
      .then((liste) => setKullanicilar(liste))
      .catch((err) =>
        setHata(err instanceof Error ? err.message : 'Kullanıcılar yüklenemedi.')
      )
      .finally(() => setYukleniyor(false));
  }, []);

  const bolgeOzeti = useMemo(() => {
    const harita = new Map<
      string,
      { bolge: string; parselSayisi: number; toplamDekar: number; onayliSayisi: number }
    >();

    for (const p of parseller) {
      const bolge = p.koyMahalle || 'Diğer Lapseki';
      const mevcut = harita.get(bolge) ?? {
        bolge,
        parselSayisi: 0,
        toplamDekar: 0,
        onayliSayisi: 0,
      };
      mevcut.parselSayisi += 1;
      mevcut.toplamDekar += p.alanDekar ?? 0;
      if (p.muhendisIncelemesi?.durum === 'Onaylandi') {
        mevcut.onayliSayisi += 1;
      }
      harita.set(bolge, mevcut);
    }

    return Array.from(harita.values()).sort((a, b) => b.toplamDekar - a.toplamDekar);
  }, [parseller]);

  const toplamDekar = useMemo(
    () => parseller.reduce((acc, p) => acc + (p.alanDekar ?? 0), 0),
    [parseller]
  );

  async function handleKullaniciEkle() {
    setHata(null);
    setBilgi(null);
    if (!yeniAdSoyad.trim() || !yeniEposta.includes('@')) {
      setHata('Geçerli bir ad soyad ve e-posta adresi girin.');
      return;
    }

    setEkleniyor(true);
    try {
      const yeni = await AdminService.kullaniciEkle({
        adSoyad: yeniAdSoyad.trim(),
        eposta: yeniEposta.trim().toLowerCase(),
        rol: yeniRol,
      });
      setKullanicilar((prev) => [yeni, ...prev]);
      setYeniAdSoyad('');
      setYeniEposta('');
      setBilgi(`${yeni.eposta} adresi ${yeni.rol} yetkisiyle tanımlandı.`);
    } catch (err) {
      setHata(err instanceof Error ? err.message : 'Kullanıcı eklenemedi.');
    } finally {
      setEkleniyor(false);
    }
  }

  async function handleRolDegistir(id: string, rol: KullaniciRolu) {
    setHata(null);
    setBilgi(null);
    try {
      const guncel = await AdminService.rolGuncelle(id, rol);
      setKullanicilar((prev) => prev.map((k) => (k.id === id ? guncel : k)));
      setBilgi(`${guncel.adSoyad} için rol güncellendi.`);
    } catch (err) {
      setHata(err instanceof Error ? err.message : 'Rol güncellenemedi.');
    }
  }

  async function handleDurumDegistir(id: string, aktif: boolean) {
    setHata(null);
    setBilgi(null);
    try {
      const guncel = await AdminService.durumGuncelle(id, aktif);
      setKullanicilar((prev) => prev.map((k) => (k.id === id ? guncel : k)));
      setBilgi(
        `${guncel.adSoyad} hesabı ${aktif ? 'aktif' : 'pasif'} duruma getirildi.`
      );
    } catch (err) {
      setHata(err instanceof Error ? err.message : 'Durum güncellenemedi.');
    }
  }

  function kriterAlaniGuncelle(
    urunAdi: string,
    alan: keyof Pick<
      UrunKriteriDto,
      | 'phIdealMin'
      | 'phIdealMax'
      | 'minOrganikMadde'
      | 'sicaklikIdealMin'
      | 'sicaklikIdealMax'
      | 'yagisIdealMin'
      | 'yagisIdealMax'
    >,
    deger: number
  ) {
    if (Number.isNaN(deger)) return;
    setKriterTaslaklari((prev) =>
      prev.map((k) => (k.urunAdi === urunAdi ? { ...k, [alan]: deger } : k))
    );
  }

  async function handleKriterKaydet(kriter: UrunKriteriDto) {
    setHata(null);
    setBilgi(null);
    setKaydedilenUrun(kriter.urunAdi);
    try {
      const guncel = await AdminService.urunKriteriGuncelle(kriter.urunAdi, {
        phIdealMin: kriter.phIdealMin,
        phIdealMax: kriter.phIdealMax,
        minOrganikMadde: kriter.minOrganikMadde,
        sicaklikIdealMin: kriter.sicaklikIdealMin,
        sicaklikIdealMax: kriter.sicaklikIdealMax,
        yagisIdealMin: kriter.yagisIdealMin,
        yagisIdealMax: kriter.yagisIdealMax,
      });
      const yeniListe = kriterTaslaklari.map((k) =>
        k.urunAdi === guncel.urunAdi ? guncel : k
      );
      setKriterTaslaklari(yeniListe);
      onKriterGuncellendi(yeniListe);
      setBilgi(`${guncel.urunAdi} değerlendirme eşikleri güncellendi.`);
    } catch (err) {
      setHata(err instanceof Error ? err.message : 'Kriter kaydedilemedi.');
    } finally {
      setKaydedilenUrun(null);
    }
  }

  return (
    <section
      aria-label="Sistem Yöneticisi (Admin) Paneli"
      className="fixed inset-0 top-[calc(5.6rem+env(safe-area-inset-top))] z-[930] overflow-y-auto bg-[#F5F6F3] px-4 py-5 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:top-4 md:right-4 md:bottom-4 md:left-[110px] md:rounded-2xl md:border md:border-[#DCE1D6] md:px-6 md:py-6 md:pb-8 md:shadow-[0_12px_32px_-8px_rgba(28,38,29,0.16)]"
    >
      <div className="mx-auto max-w-7xl space-y-5">
        <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold text-[#C2591A]">
              Sistem Yönetimi ve Kalibrasyon
            </p>
            <h2 className="font-display mt-0.5 text-2xl font-bold tracking-tight text-[#1C261D]">
              Admin Paneli
            </h2>
            <p className="mt-1 text-sm text-[#58635A]">
              Lapseki parsel istatistiklerini izleyin, ziraat mühendisi yetkilerini ve
              ürün ekolojik eşiklerini yönetin.
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-[#E0E4DA] bg-[#FFFFFF] p-1">
            {[
              { id: 'ozet' as const, etiket: 'Bölge Özeti', Ikon: BarChart3 },
              {
                id: 'kullanicilar' as const,
                etiket: 'Kullanıcı & Yetkiler',
                Ikon: Users,
              },
              { id: 'kriterler' as const, etiket: 'Ürün Kriterleri', Ikon: Sprout },
            ].map((item) => {
              const aktif = sekme === item.id;
              const ItemIkon = item.Ikon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSekme(item.id)}
                  className={`flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                    aktif
                      ? 'bg-[#1E4620] text-[#FFFFFF]'
                      : 'text-[#58635A] hover:bg-[#F5F6F3] hover:text-[#1C261D]'
                  }`}
                >
                  <ItemIkon className="h-3.5 w-3.5" aria-hidden="true" />
                  {item.etiket}
                </button>
              );
            })}
          </div>
        </header>

        {hata && (
          <div
            role="alert"
            className="rounded-xl border border-[#F2C4BE] bg-[#FDF0EE] px-4 py-3 text-xs font-medium text-[#9E2A1F]"
          >
            {hata}
          </div>
        )}
        {bilgi && (
          <div
            role="status"
            className="rounded-xl border border-[#B8DFB9] bg-[#ECF6EC] px-4 py-3 text-xs font-semibold text-[#175923]"
          >
            {bilgi}
          </div>
        )}

        {/* SEKME 1: BÖLGE ÖZETİ */}
        {sekme === 'ozet' && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 divide-y divide-[#ECEFE9] rounded-xl border border-[#E0E4DA] bg-[#FFFFFF] lg:grid-cols-4 lg:divide-x lg:divide-y-0">
              <div className="px-4 py-3.5">
                <p className="text-xs font-medium text-[#58635A]">Kayıtlı Tarla</p>
                <p className="font-metric mt-1 text-2xl font-bold text-[#1C261D]">
                  {parseller.length}
                </p>
              </div>
              <div className="border-l border-[#ECEFE9] px-4 py-3.5 lg:border-l-0">
                <p className="text-xs font-medium text-[#58635A]">Toplam Alan</p>
                <p className="font-metric mt-1 text-2xl font-bold text-[#1C261D]">
                  {toplamDekar.toFixed(1)} da
                </p>
              </div>
              <div className="px-4 py-3.5">
                <p className="text-xs font-medium text-[#58635A]">Yetkili Kullanıcı</p>
                <p className="font-metric mt-1 text-2xl font-bold text-[#1C261D]">
                  {kullanicilar.length}
                </p>
              </div>
              <div className="border-l border-[#ECEFE9] px-4 py-3.5 lg:border-l-0">
                <p className="text-xs font-medium text-[#58635A]">Tanımlı Ürün</p>
                <p className="font-metric mt-1 text-2xl font-bold text-[#1C261D]">
                  {kriterTaslaklari.length}
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#E0E4DA] bg-[#FFFFFF]">
              <div className="border-b border-[#ECEFE9] px-5 py-3.5">
                <h3 className="font-display text-base font-bold text-[#1C261D]">
                  Köy ve Mevki Bazlı Tarla Dağılımı
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#ECEFE9] bg-[#F5F6F3] text-xs font-semibold text-[#58635A]">
                    <tr>
                      <th className="px-5 py-3">Köy / Mevki</th>
                      <th className="px-5 py-3 text-right">Parsel Sayısı</th>
                      <th className="px-5 py-3 text-right">Toplam Alan (Dönüm)</th>
                      <th className="px-5 py-3 text-right">Mühendis Onaylı</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECEFE9]">
                    {bolgeOzeti.map((satir) => (
                      <tr key={satir.bolge} className="hover:bg-[#FAFBF9]">
                        <td className="px-5 py-3 font-semibold text-[#1C261D]">
                          {satir.bolge}
                        </td>
                        <td className="font-mono-num px-5 py-3 text-right text-[#1C261D]">
                          {satir.parselSayisi}
                        </td>
                        <td className="font-mono-num px-5 py-3 text-right text-[#1C261D]">
                          {satir.toplamDekar.toFixed(1)}
                        </td>
                        <td className="font-mono-num px-5 py-3 text-right font-semibold text-[#175923]">
                          {satir.onayliSayisi}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* SEKME 2: KULLANICI & YETKİ YÖNETİMİ */}
        {sekme === 'kullanicilar' && (
          <div className="space-y-5">
            <div className="rounded-xl border border-[#E0E4DA] bg-[#FFFFFF] p-5">
              <h3 className="font-display text-base font-bold text-[#1C261D]">
                Yeni Ziraat Mühendisi veya Yönetici Yetkilendir
              </h3>
              <p className="mt-1 text-xs text-[#58635A]">
                Buraya eklenen e-posta adresi Google ile giriş yaptığında otomatik olarak
                atanan rolle oturum açar.
              </p>

              <div className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-12">
                <input
                  type="text"
                  value={yeniAdSoyad}
                  onChange={(e) => setYeniAdSoyad(e.target.value)}
                  placeholder="Ad Soyad (Örn: Zir. Müh. Ayşe Kaya)"
                  className="h-11 rounded-lg border border-[#D4D9CE] bg-[#FFFFFF] px-3 text-sm text-[#1C261D] focus:border-[#1E4620] focus:outline-none md:col-span-4"
                />
                <input
                  type="email"
                  value={yeniEposta}
                  onChange={(e) => setYeniEposta(e.target.value)}
                  placeholder="E-posta adresi (Gmail / Kurumsal)"
                  className="h-11 rounded-lg border border-[#D4D9CE] bg-[#FFFFFF] px-3 text-sm text-[#1C261D] focus:border-[#1E4620] focus:outline-none md:col-span-4"
                />
                <select
                  aria-label="Kullanıcı rolü"
                  value={yeniRol}
                  onChange={(e) => setYeniRol(e.target.value as KullaniciRolu)}
                  className="h-11 rounded-lg border border-[#D4D9CE] bg-[#FFFFFF] px-3 text-xs font-semibold text-[#1C261D] focus:border-[#1E4620] focus:outline-none md:col-span-2"
                >
                  {ROL_SECENEKLERI.map((r) => (
                    <option key={r.deger} value={r.deger}>
                      {r.etiket}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={ekleniyor}
                  onClick={() => void handleKullaniciEkle()}
                  className="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#1E4620] px-4 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#153317] disabled:opacity-75 md:col-span-2"
                >
                  {ekleniyor ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>Ekle</span>
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#E0E4DA] bg-[#FFFFFF]">
              <div className="flex items-center justify-between border-b border-[#ECEFE9] px-5 py-3.5">
                <h3 className="font-display text-base font-bold text-[#1C261D]">
                  Kayıtlı Kullanıcılar ({kullanicilar.length})
                </h3>
                {yukleniyor && (
                  <Loader2
                    className="h-4 w-4 animate-spin text-[#C2591A]"
                    aria-hidden="true"
                  />
                )}
              </div>

              <div className="divide-y divide-[#ECEFE9]">
                {kullanicilar.map((k) => {
                  const kendiHesabi = k.id === aktifKullaniciId;
                  return (
                    <div
                      key={k.id}
                      className="flex flex-col gap-3 px-5 py-3.5 md:flex-row md:items-center md:justify-between"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-display text-sm font-bold text-[#1C261D]">
                            {k.adSoyad}
                          </p>
                          {kendiHesabi && (
                            <span className="rounded-md bg-[#ECF6EC] px-2 py-0.5 text-[11px] font-semibold text-[#175923]">
                              Siz
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-[#58635A]">
                          {k.eposta}
                          {k.sonGirisTarihi ? ` · Son giriş: ${k.sonGirisTarihi}` : ''}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label={`${k.adSoyad} rolü`}
                          value={k.rol}
                          onChange={(e) =>
                            void handleRolDegistir(k.id, e.target.value as KullaniciRolu)
                          }
                          className="h-9 rounded-lg border border-[#D4D9CE] bg-[#F5F6F3] px-3 text-xs font-semibold text-[#1C261D] focus:border-[#1E4620] focus:outline-none"
                        >
                          {ROL_SECENEKLERI.map((r) => (
                            <option key={r.deger} value={r.deger}>
                              {r.etiket}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => void handleDurumDegistir(k.id, !k.aktif)}
                          className={`flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                            k.aktif
                              ? 'border-[#B8DFB9] bg-[#ECF6EC] text-[#175923]'
                              : 'border-[#F2C4BE] bg-[#FDF0EE] text-[#9E2A1F]'
                          }`}
                        >
                          {k.aktif ? (
                            <>
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              Aktif
                            </>
                          ) : (
                            <>
                              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                              Pasif
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* SEKME 3: ÜRÜN KRİTERLERİ */}
        {sekme === 'kriterler' && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {kriterTaslaklari.map((kriter) => {
              const kayitSuruyor = kaydedilenUrun === kriter.urunAdi;
              return (
                <article
                  key={kriter.urunAdi}
                  className="rounded-xl border border-[#E0E4DA] bg-[#FFFFFF] p-5"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-[#ECEFE9] pb-3">
                    <div>
                      <h3 className="font-display text-base font-bold text-[#1C261D]">
                        {kriter.urunAdi}
                      </h3>
                      <p className="text-xs text-[#58635A]">{kriter.kategori}</p>
                    </div>
                    <button
                      type="button"
                      disabled={kayitSuruyor}
                      onClick={() => void handleKriterKaydet(kriter)}
                      className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#1E4620] px-3.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#153317] disabled:opacity-75"
                    >
                      {kayitSuruyor ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Save className="h-3.5 w-3.5 text-[#F3D792]" aria-hidden="true" />
                      )}
                      Kaydet
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
                    <label className="space-y-1">
                      <span className="block font-semibold text-[#58635A]">
                        İdeal pH Alt
                      </span>
                      <input
                        type="number"
                        step="0.1"
                        value={kriter.phIdealMin}
                        onChange={(e) =>
                          kriterAlaniGuncelle(
                            kriter.urunAdi,
                            'phIdealMin',
                            Number(e.target.value)
                          )
                        }
                        className="font-metric h-10 w-full rounded-lg border border-[#D4D9CE] bg-[#F5F6F3] px-3 font-bold text-[#1C261D] focus:border-[#1E4620] focus:bg-[#FFFFFF] focus:outline-none"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="block font-semibold text-[#58635A]">
                        İdeal pH Üst
                      </span>
                      <input
                        type="number"
                        step="0.1"
                        value={kriter.phIdealMax}
                        onChange={(e) =>
                          kriterAlaniGuncelle(
                            kriter.urunAdi,
                            'phIdealMax',
                            Number(e.target.value)
                          )
                        }
                        className="font-metric h-10 w-full rounded-lg border border-[#D4D9CE] bg-[#F5F6F3] px-3 font-bold text-[#1C261D] focus:border-[#1E4620] focus:bg-[#FFFFFF] focus:outline-none"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="block font-semibold text-[#58635A]">
                        Min. Org. Madde (%)
                      </span>
                      <input
                        type="number"
                        step="0.1"
                        value={kriter.minOrganikMadde}
                        onChange={(e) =>
                          kriterAlaniGuncelle(
                            kriter.urunAdi,
                            'minOrganikMadde',
                            Number(e.target.value)
                          )
                        }
                        className="font-metric h-10 w-full rounded-lg border border-[#D4D9CE] bg-[#F5F6F3] px-3 font-bold text-[#1C261D] focus:border-[#1E4620] focus:bg-[#FFFFFF] focus:outline-none"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="block font-semibold text-[#58635A]">
                        Sıcaklık Alt (°C)
                      </span>
                      <input
                        type="number"
                        step="0.5"
                        value={kriter.sicaklikIdealMin}
                        onChange={(e) =>
                          kriterAlaniGuncelle(
                            kriter.urunAdi,
                            'sicaklikIdealMin',
                            Number(e.target.value)
                          )
                        }
                        className="font-metric h-10 w-full rounded-lg border border-[#D4D9CE] bg-[#F5F6F3] px-3 font-bold text-[#1C261D] focus:border-[#1E4620] focus:bg-[#FFFFFF] focus:outline-none"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="block font-semibold text-[#58635A]">
                        Sıcaklık Üst (°C)
                      </span>
                      <input
                        type="number"
                        step="0.5"
                        value={kriter.sicaklikIdealMax}
                        onChange={(e) =>
                          kriterAlaniGuncelle(
                            kriter.urunAdi,
                            'sicaklikIdealMax',
                            Number(e.target.value)
                          )
                        }
                        className="font-metric h-10 w-full rounded-lg border border-[#D4D9CE] bg-[#F5F6F3] px-3 font-bold text-[#1C261D] focus:border-[#1E4620] focus:bg-[#FFFFFF] focus:outline-none"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="block font-semibold text-[#58635A]">
                        Min. Yağış (mm)
                      </span>
                      <input
                        type="number"
                        step="10"
                        value={kriter.yagisIdealMin}
                        onChange={(e) =>
                          kriterAlaniGuncelle(
                            kriter.urunAdi,
                            'yagisIdealMin',
                            Number(e.target.value)
                          )
                        }
                        className="font-metric h-10 w-full rounded-lg border border-[#D4D9CE] bg-[#F5F6F3] px-3 font-bold text-[#1C261D] focus:border-[#1E4620] focus:bg-[#FFFFFF] focus:outline-none"
                      />
                    </label>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
