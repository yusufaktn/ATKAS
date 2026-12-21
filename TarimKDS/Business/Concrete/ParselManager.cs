using Business.Mapping;
using Business.Validation;
using Data.Abstract;
using Entity;
using Business.Abstract;
using Dto;

namespace Business.Concrete;

public sealed class ParselManager(IParselRepository parselRepository, Func<double, double, string> enYakinBolge,
    ISinirServisi sinir) : IParselService
{
    public async Task<IEnumerable<ParselDto>> Listele(string? eposta) =>
        (await parselRepository.GorunurListe(eposta)).Select(ParselEsleme.Olustur);

    public async Task<IEnumerable<ParselDto>> TumunuListele() =>
        (await parselRepository.TumunuListele()).Select(ParselEsleme.Olustur);

    public async Task<ParselDto> Kaydet(ParselDto istek, string eposta, bool adminMi)
    {
        var hata = TarimDogrulama.Parsel(istek);
        if (hata is not null) throw new IsKuraliException(IsKuraliHatasi.GecersizIstek, hata);

        var parsel = istek.Id is int id ? await parselRepository.DetayBul(id) : null;
        if (istek.Id.HasValue && parsel == null) throw new IsKuraliException(IsKuraliHatasi.Bulunamadi);
        if (parsel != null && !Degistirebilir(parsel, eposta, adminMi)) throw new IsKuraliException(IsKuraliHatasi.Yetkisiz);
        var durum = sinir.Dogrula(istek.PoligonKoordinatJson).Durum;
        if (durum is "Disarida" or "Gecersiz")
            throw new IsKuraliException(IsKuraliHatasi.GecersizIstek,
                durum == "Disarida" ? "Çizim Lapseki sınırının dışında." : "Geçersiz parsel geometrisi.");
        if (parsel == null)
        {
            parsel = new Parsel { SahipEposta = eposta };
            parselRepository.Ekle(parsel);
        }
        var koyMahalle = string.IsNullOrWhiteSpace(istek.KoyMahalle)
            ? enYakinBolge(istek.MerkezEnlem, istek.MerkezBoylam)
            : istek.KoyMahalle.Trim();
        ParselEsleme.Uygula(istek, parsel, koyMahalle);
        parsel.Update();
        await parselRepository.Kaydet();
        return ParselEsleme.Olustur(parsel);
    }

    public async Task Sil(int id, string eposta, bool adminMi)
    {
        var p = await parselRepository.Bul(id);
        if (p is null) throw new IsKuraliException(IsKuraliHatasi.Bulunamadi);
        if (!Degistirebilir(p, eposta, adminMi)) throw new IsKuraliException(IsKuraliHatasi.Yetkisiz);
        if (await parselRepository.DefterKaydiVar(id))
            throw new IsKuraliException(IsKuraliHatasi.Cakisma, "Defter kayıtları bulunan parsel silinemez.");
        parselRepository.Sil(p);
        await parselRepository.Kaydet();
    }

    private static bool Degistirebilir(Parsel parsel, string eposta, bool adminMi) =>
        !parsel.OrnekMi && (parsel.SahipEposta == eposta || adminMi);
}
