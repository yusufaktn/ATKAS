using System.Text.Json;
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
        (await parselRepository.GorunurListe(eposta)).Select(p => KisiyeOzel(p, eposta));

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
        return KisiyeOzel(parsel, eposta);
    }

    private static UretimTakvimiDto? Oku(Parsel p) => p.TakvimJson is null
        ? null : JsonSerializer.Deserialize<UretimTakvimiDto>(p.TakvimJson);

    private static bool Sahibi(Parsel p, string? eposta) =>
        !p.OrnekMi && !string.IsNullOrWhiteSpace(eposta) && p.SahipEposta == eposta;

    private static ParselDto KisiyeOzel(Parsel p, string? eposta) =>
        ParselEsleme.Olustur(p) with { Takvim = Sahibi(p, eposta) ? Oku(p) : null };

    public async Task<UretimTakvimiDto> TakvimKaydet(int id, UretimTakvimiDto istek, string eposta)
    {
        var p = await parselRepository.DetayBul(id) ?? throw new IsKuraliException(IsKuraliHatasi.Bulunamadi);
        if (!Sahibi(p, eposta)) throw new IsKuraliException(IsKuraliHatasi.Yetkisiz);
        if ((Oku(p)?.Surum ?? 0) != istek.Surum)
            throw new IsKuraliException(IsKuraliHatasi.Cakisma, "Takvim başka bir oturumda değişti. Sayfayı yenileyin.");
        var bugun = DateOnly.FromDateTime(DateTime.UtcNow.AddHours(3));
        var ids = new HashSet<string>();
        if (istek.HatirlatmaGun is not (0 or 1 or 3 or 7) || istek.Islemler is null or { Length: > 1000 } ||
            istek.Islemler.Any(i => i is null || string.IsNullOrWhiteSpace(i.Id) || i.Id.Length > 180 ||
                !ids.Add(i.Id) || i.Tarih.Year < 1000 || i.Durum is not ("acik" or "bitti" or "atla") ||
                (i.Durum == "bitti" && i.Tarih > bugun) || i.Urun?.Length > 100 ||
                (i.Id.StartsWith("el-") ? string.IsNullOrWhiteSpace(i.Baslik) || i.Baslik.Length > 120
                                         : i.Baslik != null || !i.Id.StartsWith("oto-"))))
            throw new IsKuraliException(IsKuraliHatasi.GecersizIstek, "Takvim verilerini ve işlem tarihini kontrol edin.");
        var sonuc = istek with { Surum = istek.Surum + 1 };
        p.TakvimJson = JsonSerializer.Serialize(sonuc);
        await parselRepository.Kaydet();
        return sonuc;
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
