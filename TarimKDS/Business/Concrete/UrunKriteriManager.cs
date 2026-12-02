using Business.Mapping;
using Business.Validation;
using Data.Abstract;
using Business.Abstract;
using Dto;

namespace Business.Concrete;

public sealed class UrunKriteriManager(IUrunKriteriRepository kriterRepository) : IUrunKriteriService
{
    public async Task<IEnumerable<KriterDto>> Listele() =>
        (await kriterRepository.Listele()).Select(KriterEsleme.Olustur);

    public async Task<KriterDto> Duzenle(string urunAdi, KriterDegisikligi istek)
    {
        var k = await kriterRepository.Bul(urunAdi);
        if (k is null) throw new IsKuraliException(IsKuraliHatasi.Bulunamadi);
        var mevcut = KriterEsleme.Olustur(k);
        var phMin = istek.PhIdealMin ?? mevcut.PhIdealMin;
        var phMax = istek.PhIdealMax ?? mevcut.PhIdealMax;
        var yeni = mevcut with
        {
            PhIdealMin = phMin, PhIdealMax = phMax,
            MinOrganikMadde = istek.MinOrganikMadde ?? mevcut.MinOrganikMadde,
            SicaklikIdealMin = istek.SicaklikIdealMin ?? mevcut.SicaklikIdealMin,
            SicaklikIdealMax = istek.SicaklikIdealMax ?? mevcut.SicaklikIdealMax,
            YagisIdealMin = istek.YagisIdealMin ?? mevcut.YagisIdealMin,
            YagisIdealMax = istek.YagisIdealMax ?? mevcut.YagisIdealMax,
            Notlar = mevcut.Notlar with { IdealPhMetni = FormattableString.Invariant($"{phMin:F1} – {phMax:F1}") }
        };
        if (phMin < 0 || phMax > 14 || phMin > phMax || yeni.MinOrganikMadde is < 0 or > 100 ||
            yeni.YagisIdealMin < 0 || yeni.YagisIdealMin > yeni.YagisIdealMax ||
            yeni.SicaklikIdealMin > yeni.SicaklikIdealMax)
            throw new IsKuraliException(IsKuraliHatasi.GecersizIstek, "Kriter aralıkları geçersiz.");
        KriterEsleme.Uygula(yeni, k);
        k.Update();
        await kriterRepository.Kaydet();
        return yeni;
    }
}
