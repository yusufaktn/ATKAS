using Business.Abstract;
using Business.Validation;
using Data.Abstract;
using Dto;
using Entity;

namespace Business.Concrete;

public sealed class DefterManager(IParselRepository parseller, IDefterRepository defter) : IDefterService
{
    public static void Yetki(Parsel parsel, string? eposta, bool admin)
    {
        if (parsel.OrnekMi || (!admin && (string.IsNullOrWhiteSpace(eposta) || parsel.SahipEposta != eposta)))
            throw new IsKuraliException(IsKuraliHatasi.Yetkisiz);
    }

    private async Task Kontrol(int parselId, int yil, string? eposta, bool admin)
    {
        if (parselId <= 0 || yil is < 1 or > 9999)
            throw new IsKuraliException(IsKuraliHatasi.GecersizIstek, "Geçersiz parsel veya yıl.");
        var parsel = await parseller.Bul(parselId) ?? throw new IsKuraliException(IsKuraliHatasi.Bulunamadi);
        Yetki(parsel, eposta, admin);
    }

    public static void Dogrula(DefterIstegi veri, int yil)
    {
        if (veri.Tarih.Year != yil || veri.Tarih == default || veri.Tur is not ("gelir" or "gider" or "hasat") ||
            string.IsNullOrWhiteSpace(veri.Kategori) || veri.Kategori.Length > 80 || veri.Not?.Length > 300 ||
            veri.Miktar is <= 0 or > 100000000 || decimal.Round(veri.Miktar, 3) != veri.Miktar ||
            veri.Birim is not ("kg" or "litre" or "adet" or "dönüm" or "saat" or "toplam"))
            throw new IsKuraliException(IsKuraliHatasi.GecersizIstek, "Tarih, kategori, ölçü ve miktarı kontrol edin.");
        if (veri.Tur == "hasat")
        {
            if (veri.Birim != "kg" || veri.BirimFiyati != null)
                throw new IsKuraliException(IsKuraliHatasi.GecersizIstek, "Hasat kg olarak ve fiyatsız girilmelidir.");
            return;
        }
        if (veri.BirimFiyati is not decimal fiyat || fiyat is <= 0 or > 100000000 ||
            decimal.Round(fiyat, 2) != fiyat || fiyat * veri.Miktar > 10000000000m)
            throw new IsKuraliException(IsKuraliHatasi.GecersizIstek, "Birim fiyatını ve toplam tutarı kontrol edin.");
    }

    public static DefterSatiri Esleme(DefterKaydi k) =>
        new(k.Id, k.Tarih, k.Tur, k.Kategori, k.Miktar, k.Birim, k.BirimFiyati,
            k.Tur == "hasat" ? null : decimal.Round(k.Miktar * k.BirimFiyati!.Value, 2, MidpointRounding.AwayFromZero), k.Not);

    public async Task<DefterOzeti> Listele(int parselId, int yil, string? eposta, bool admin)
    {
        await Kontrol(parselId, yil, eposta, admin);
        var satirlar = (await defter.Listele(parselId, yil)).Select(Esleme).ToArray();
        return new(satirlar, satirlar.Where(k => k.Tur == "gelir").Sum(k => k.Tutar ?? 0),
            satirlar.Where(k => k.Tur == "gider").Sum(k => k.Tutar ?? 0),
            satirlar.Where(k => k.Tur == "hasat").Sum(k => k.Miktar));
    }

    public async Task<DefterSatiri> Ekle(int parselId, int yil, string? eposta, bool admin, DefterIstegi istek)
    {
        await Kontrol(parselId, yil, eposta, admin);
        Dogrula(istek, yil);
        var kayit = new DefterKaydi
        {
            ParselId = parselId, Tarih = istek.Tarih, Tur = istek.Tur, Kategori = istek.Kategori.Trim(),
            Miktar = istek.Miktar, Birim = istek.Birim, BirimFiyati = istek.BirimFiyati, Not = istek.Not?.Trim()
        };
        kayit.Update();
        await defter.Ekle(kayit);
        return Esleme(kayit);
    }

    public async Task Sil(int parselId, int yil, string? eposta, bool admin, int id)
    {
        await Kontrol(parselId, yil, eposta, admin);
        if (!await defter.Sil(parselId, yil, id)) throw new IsKuraliException(IsKuraliHatasi.Bulunamadi);
    }
}
