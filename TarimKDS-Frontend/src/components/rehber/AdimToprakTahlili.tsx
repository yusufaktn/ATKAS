import { EkimAlanlari } from '../ortak/EkimAlanlari.tsx';
import { lazy, Suspense, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Info, Minus, Plus } from 'lucide-react';
import type { FocusEvent } from 'react';
import { TOPRAK_CINSLERI } from '../../data/lapsekiVerileri.ts';
import { EKSIK_TOPRAK_UYARISI } from '../../engine/uygunlukMotoru.ts';
import type { ToprakAnaliziDto } from '../../types/tarim.ts';

const BilgiBankasi = lazy(() => import('./BilgiBankasi.tsx'));

interface AdimToprakTahliliProps {
  toprak: ToprakAnaliziDto;
  onToprakGuncelle: (guncelleme: Partial<ToprakAnaliziDto>) => void;
  onGeri: () => void;
  onAnalizBaslat: () => void;
  onInputFocus: (e: FocusEvent<HTMLInputElement>) => void;
}

const HIZLI_PH_SECENEKLERI = [
  { deger: 5.8, etiket: '5.8 Asidik' },
  { deger: 6.5, etiket: '6.5 İdeal' },
  { deger: 7.0, etiket: '7.0 Nötr' },
  { deger: 7.6, etiket: '7.6 Kireçli' },
];

const HIZLI_ORGANIK_SECENEKLERI = [
  { deger: 1.5, etiket: '%1.5 Düşük' },
  { deger: 2.5, etiket: '%2.5 Orta' },
  { deger: 3.5, etiket: '%3.5 Zengin' },
];

export function AdimToprakTahlili({
  toprak,
  onToprakGuncelle,
  onGeri,
  onAnalizBaslat,
  onInputFocus,
}: AdimToprakTahliliProps) {
  const [acik, setAcik] = useState(false);
  const tumToprakBos =
    (toprak.phDegeri === null || toprak.phDegeri === undefined) &&
    (toprak.organikMaddeYuzdesi === null || toprak.organikMaddeYuzdesi === undefined) &&
    (!toprak.toprakTeksturu || toprak.toprakTeksturu.trim() === '');

  const eksikToprakUyarisiGoster = Boolean(toprak.tahlilYok) || tumToprakBos;

  function phAdimla(fark: number) {
    const mevcut = typeof toprak.phDegeri === 'number' ? toprak.phDegeri : 6.5;
    const yeni = Number(Math.min(9.5, Math.max(3.5, mevcut + fark)).toFixed(1));
    onToprakGuncelle({ phDegeri: yeni, tahlilYok: false });
  }

  function organikAdimla(fark: number) {
    const mevcut =
      typeof toprak.organikMaddeYuzdesi === 'number'
        ? toprak.organikMaddeYuzdesi
        : 2.0;
    const yeni = Number(Math.min(15, Math.max(0.2, mevcut + fark)).toFixed(1));
    onToprakGuncelle({ organikMaddeYuzdesi: yeni, tahlilYok: false });
  }

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div>
        <h2 className="font-display text-xl font-bold tracking-tight text-[#1C261D]">
          Toprak Tahlil Bilgileri
        </h2>
        <p className="mt-1 text-[13.5px] leading-relaxed text-[#58635A]">
          Raporunuzdaki değerleri girin veya yakın bir hazır seçenek işaretleyin.
        </p>
      </div>

      <label className="flex min-h-[48px] cursor-pointer items-center gap-3 rounded-xl border border-[#E0E4DA] bg-[#FFFFFF] px-3.5 py-2.5 transition-colors hover:bg-[#ECEFE9]/45">
        <input
          type="checkbox"
          checked={Boolean(toprak.tahlilYok)}
          onChange={(e) => {
            const isaretli = e.target.checked;
            onToprakGuncelle({
              tahlilYok: isaretli,
              ...(isaretli
                ? {
                    ecDegeri: null,
                    ecYontemi: null,
                    phDegeri: null,
                    organikMaddeYuzdesi: null,
                    toprakTeksturu: null,
                  }
                : {}),
            });
          }}
          className="h-5 w-5 shrink-0 cursor-pointer accent-[#1E4620]"
        />
        <span className="text-[13.5px] font-semibold text-[#1C261D]">
          Elimde toprak analiz raporu yok
        </span>
      </label>

      {eksikToprakUyarisiGoster && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-[#F3D792] bg-[#FEF7E6] p-3.5 text-[#78350F]"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="text-xs leading-relaxed font-medium">{EKSIK_TOPRAK_UYARISI}</p>
        </div>
      )}

      <div
        className={`space-y-4 transition-opacity ${
          toprak.tahlilYok ? 'pointer-events-none opacity-45' : 'opacity-100'
        }`}
      >
        {/* Toprak pH Kartı */}
        <div className="rounded-xl border border-[#E0E4DA] bg-[#FFFFFF] p-4">
          <div className="flex items-baseline justify-between gap-2">
            <label
              htmlFor="toprak-ph"
              className="font-display text-sm font-semibold text-[#1C261D]"
            >
              Toprak pH Değeri
            </label>
            <span className="text-xs text-[#58635A]">Raporda &ldquo;pH&rdquo; satırı</span>
          </div>

          <div className="mt-2.5 flex items-center gap-2">
            <button
              type="button"
              disabled={Boolean(toprak.tahlilYok)}
              onClick={() => phAdimla(-0.1)}
              aria-label="pH değerini 0.1 azalt"
              className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#D4D9CE] bg-[#F5F6F3] text-[#1C261D] transition-colors hover:bg-[#ECEFE9]"
            >
              <Minus className="h-4 w-4" />
            </button>
            <input
              id="toprak-ph"
              type="number"
              inputMode="decimal"
              enterKeyHint="next"
              step="0.1"
              min="3.5"
              max="9.5"
              onFocus={onInputFocus}
              disabled={Boolean(toprak.tahlilYok)}
              value={toprak.phDegeri ?? ''}
              onChange={(e) =>
                onToprakGuncelle({
                  phDegeri: e.target.value === '' ? null : Number(e.target.value),
                  tahlilYok: false,
                })
              }
              placeholder="Örn: 6.6"
              className="font-metric h-11 min-w-0 flex-1 rounded-lg border border-[#D4D9CE] bg-[#FFFFFF] px-3 text-center text-lg font-bold text-[#1C261D] placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:text-[#848E85] focus:border-[#1E4620] focus:outline-none"
            />
            <button
              type="button"
              disabled={Boolean(toprak.tahlilYok)}
              onClick={() => phAdimla(0.1)}
              aria-label="pH değerini 0.1 artır"
              className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#D4D9CE] bg-[#F5F6F3] text-[#1C261D] transition-colors hover:bg-[#ECEFE9]"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {HIZLI_PH_SECENEKLERI.map((secenek) => {
              const secili = toprak.phDegeri === secenek.deger;
              return (
                <button
                  key={secenek.deger}
                  type="button"
                  disabled={Boolean(toprak.tahlilYok)}
                  onClick={() =>
                    onToprakGuncelle({ phDegeri: secenek.deger, tahlilYok: false })
                  }
                  className={`min-h-[38px] cursor-pointer rounded-lg px-2 py-1 text-xs font-semibold transition-colors ${
                    secili
                      ? 'bg-[#1E4620] text-[#FFFFFF]'
                      : 'bg-[#F5F6F3] text-[#1C261D] hover:bg-[#ECEFE9]'
                  }`}
                >
                  {secenek.etiket}
                </button>
              );
            })}
          </div>
        </div>

        {/* Organik Madde Kartı */}
        <div className="rounded-xl border border-[#E0E4DA] bg-[#FFFFFF] p-4">
          <div className="flex items-baseline justify-between gap-2">
            <label
              htmlFor="organik-madde"
              className="font-display text-sm font-semibold text-[#1C261D]"
            >
              Organik Madde (%)
            </label>
            <span className="text-xs text-[#58635A]">Humus / Organik Madde</span>
          </div>

          <div className="mt-2.5 flex items-center gap-2">
            <button
              type="button"
              disabled={Boolean(toprak.tahlilYok)}
              onClick={() => organikAdimla(-0.2)}
              aria-label="Organik madde oranını 0.2 azalt"
              className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#D4D9CE] bg-[#F5F6F3] text-[#1C261D] transition-colors hover:bg-[#ECEFE9]"
            >
              <Minus className="h-4 w-4" />
            </button>
            <input
              id="organik-madde"
              type="number"
              inputMode="decimal"
              enterKeyHint="done"
              step="0.1"
              min="0"
              max="15"
              onFocus={onInputFocus}
              disabled={Boolean(toprak.tahlilYok)}
              value={toprak.organikMaddeYuzdesi ?? ''}
              onChange={(e) =>
                onToprakGuncelle({
                  organikMaddeYuzdesi:
                    e.target.value === '' ? null : Number(e.target.value),
                  tahlilYok: false,
                })
              }
              placeholder="Örn: 2.4"
              className="font-metric h-11 min-w-0 flex-1 rounded-lg border border-[#D4D9CE] bg-[#FFFFFF] px-3 text-center text-lg font-bold text-[#1C261D] placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:text-[#848E85] focus:border-[#1E4620] focus:outline-none"
            />
            <button
              type="button"
              disabled={Boolean(toprak.tahlilYok)}
              onClick={() => organikAdimla(0.2)}
              aria-label="Organik madde oranını 0.2 artır"
              className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#D4D9CE] bg-[#F5F6F3] text-[#1C261D] transition-colors hover:bg-[#ECEFE9]"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-2.5 grid grid-cols-3 gap-1.5">
            {HIZLI_ORGANIK_SECENEKLERI.map((secenek) => {
              const secili = toprak.organikMaddeYuzdesi === secenek.deger;
              return (
                <button
                  key={secenek.deger}
                  type="button"
                  disabled={Boolean(toprak.tahlilYok)}
                  onClick={() =>
                    onToprakGuncelle({
                      organikMaddeYuzdesi: secenek.deger,
                      tahlilYok: false,
                    })
                  }
                  className={`min-h-[38px] cursor-pointer rounded-lg px-2 py-1 text-xs font-semibold transition-colors ${
                    secili
                      ? 'bg-[#1E4620] text-[#FFFFFF]'
                      : 'bg-[#F5F6F3] text-[#1C261D] hover:bg-[#ECEFE9]'
                  }`}
                >
                  {secenek.etiket}
                </button>
              );
            })}
          </div>
        </div>

        {/* Toprağın Cinsi Kartı */}
        <div className="rounded-xl border border-[#E0E4DA] bg-[#FFFFFF] p-4">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-display text-sm font-semibold text-[#1C261D]">
              Toprağın Cinsi
            </span>
            <span className="text-xs text-[#58635A]">Bünye / Yapı</span>
          </div>

          <div className="mt-2.5 space-y-1.5">
            {TOPRAK_CINSLERI.map((cins) => {
              const secili = toprak.toprakTeksturu === cins.deger;
              return (
                <button
                  key={cins.deger}
                  type="button"
                  disabled={Boolean(toprak.tahlilYok)}
                  onClick={() =>
                    onToprakGuncelle({
                      toprakTeksturu: secili ? null : cins.deger,
                      tahlilYok: false,
                    })
                  }
                  className={`flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left transition-colors ${
                    secili
                      ? 'border-[#1E4620] bg-[#ECF6EC]'
                      : 'border-[#E0E4DA] bg-[#FFFFFF] hover:bg-[#F5F6F3]'
                  }`}
                >
                  <div className="min-w-0">
                    <p
                      className={`text-[13.5px] font-semibold ${
                        secili ? 'text-[#1E4620]' : 'text-[#1C261D]'
                      }`}
                    >
                      {cins.baslik}
                    </p>
                    <p className="text-xs text-[#58635A]">{cins.aciklama}</p>
                  </div>
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                      secili
                        ? 'border-[#1E4620] bg-[#1E4620] text-[#FFFFFF]'
                        : 'border-[#C8CEC0] bg-[#FFFFFF]'
                    }`}
                  >
                    {secili && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <fieldset className="space-y-3 rounded-xl border border-stone-200 p-4">
        <legend className="font-bold">Tarla koşulları ve ekim planı</legend>
        <EkimAlanlari toprak={toprak} degistir={onToprakGuncelle}/>
        <label className="block">
          EC ölçüm yöntemi
          <select disabled={toprak.tahlilYok} className="block w-full rounded-lg border p-2"
            value={toprak.ecYontemi ?? 'yok'} onChange={e => onToprakGuncelle({
              ecYontemi: e.target.value as ToprakAnaliziDto['ecYontemi'],
            })}>
            <option value="yok">Bilinmiyor</option>
            <option value="ece">ECe (doygunluk ekstraktı)</option>
            <option value="25">1:2,5</option>
            <option value="5">1:5</option>
          </select>
        </label>
        <label className="block">
          EC (dS/m)
          <input type="number" min="0" step="any" disabled={toprak.tahlilYok} inputMode="decimal" value={toprak.ecDegeri ?? ''}
            className="block w-full rounded-lg border p-2" onFocus={onInputFocus}
            onChange={e => onToprakGuncelle({
              ecDegeri: e.target.value === '' || !e.target.validity.valid ? null : e.target.valueAsNumber,
            })} />
        </label>
        <label className="block">
          Sulama olanağı
          <select className="block w-full rounded-lg border p-2" value={String(toprak.sulanabilir ?? '')}
            onChange={e => onToprakGuncelle({ sulanabilir: e.target.value ? e.target.value === 'true' : null })}>
            <option value="">Belirtilmedi</option>
            <option value="true">Var</option>
            <option value="false">Yok</option>
          </select>
        </label>
        <label className="block">
          Ekili ürün
          <input type="text" maxLength={100} className="block w-full rounded-lg border p-2"
            value={toprak.ekiliUrun ?? ''} onFocus={onInputFocus}
            onChange={e => onToprakGuncelle({ ekiliUrun: e.target.value, ekiliYil: e.target.value ? toprak.ekiliYil ?? new Date().getFullYear() : null })} />
        </label>
        <label className="block">
          Ekim yılı
          <input type="number" min="1000" max="9999" className="block w-full rounded-lg border p-2"
            value={toprak.ekiliYil ?? ''} onFocus={onInputFocus}
            onChange={e => onToprakGuncelle({ ekiliYil: e.target.value ? e.target.valueAsNumber : null })} />
        </label>
        <label className="block">
          Önceki ürün
          <input type="text" maxLength={100} className="block w-full rounded-lg border p-2"
            value={toprak.oncekiUrun ?? ''} onFocus={onInputFocus}
            onChange={e => onToprakGuncelle({ oncekiUrun: e.target.value })} />
        </label>
      </fieldset>

      <div className="flex items-center gap-2.5 pt-1">
        <button
          type="button"
          onClick={onGeri}
          className="flex min-h-[48px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#D4D9CE] bg-[#FFFFFF] px-4 text-sm font-semibold text-[#1C261D] transition-colors hover:bg-[#ECEFE9]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Geri
        </button>
        <button
          type="button"
          onClick={onAnalizBaslat}
          className="flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#1E4620] px-4 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#153317]"
        >
          <span>Uygun Ürünleri Göster</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <details onToggle={e => setAcik(e.currentTarget.open)}>
        <summary className="cursor-pointer py-3 font-bold text-green-900">Tarım bilgi bankası</summary>
        {acik && (
          <Suspense fallback={<p role="status">Yükleniyor…</p>}>
            <BilgiBankasi />
          </Suspense>
        )}
      </details>
    </div>
  );
}
