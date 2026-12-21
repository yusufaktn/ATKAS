using Dto;
using Entity;

namespace Business.Mapping;

public static class ParselEsleme
{
    public static ParselDto Olustur(Parsel p)
    {
        var t = p.ToprakAnalizleri.OrderByDescending(x => x.Id).FirstOrDefault();
        return new(p.Id, p.ParselAdi, p.KoyMahalle, p.MerkezEnlem, p.MerkezBoylam, p.PoligonKoordidantJson,
            p.AlanDekar, t is null ? null : new(t.PhDegeri, t.OrganikMaddeYuzdesi, t.ToprakTeksturu, t.TahlilYok,
                t.EceDsM, t.Sulanabilir, t.OncekiUrun),
            p.OrnekMi, DateOnly.FromDateTime(p.CreatedDate), p.SahipEposta, IncelemeDto(p.MuhendisIncelemesi));
    }

    public static void Uygula(ParselDto dto, Parsel parsel, string? koyMahalle)
    {
        parsel.ParselAdi = dto.ParselAdi.Trim();
        parsel.KoyMahalle = koyMahalle;
        parsel.MerkezEnlem = dto.MerkezEnlem;
        parsel.MerkezBoylam = dto.MerkezBoylam;
        parsel.PoligonKoordidantJson = dto.PoligonKoordinatJson ?? "[]";
        parsel.AlanDekar = dto.AlanDekar;
        parsel.ToprakAnalizleri.Clear();

        if (dto.Toprak is { } toprak)
        {
            parsel.ToprakAnalizleri.Add(new ToprakAnalizi
            {
                PhDegeri = toprak.PhDegeri,
                OrganikMaddeYuzdesi = toprak.OrganikMaddeYuzdesi,
                ToprakTeksturu = toprak.ToprakTeksturu,
                EceDsM = toprak.EceDsM,
                Sulanabilir = toprak.Sulanabilir,
                OncekiUrun = toprak.OncekiUrun?.Trim(),
                TahlilYok = toprak.TahlilYok
            });
        }
    }

    public static MuhendisIncelemesi? IncelemeOlustur(MuhendisIncelemesiDto? dto) => dto is null ? null : new()
    {
        ParselId = dto.ParselId,
        MuhendisAdSoyad = dto.MuhendisAdSoyad,
        MuhendisEposta = dto.MuhendisEposta,
        Durum = dto.Durum,
        OncelikliUrun = dto.OncelikliUrun,
        GorusNotu = dto.GorusNotu,
        GuncellemeTarihi = dto.GuncellemeTarihi
    };

    private static MuhendisIncelemesiDto? IncelemeDto(MuhendisIncelemesi? inceleme) => inceleme is null ? null :
        new(inceleme.ParselId, inceleme.MuhendisAdSoyad, inceleme.MuhendisEposta, inceleme.Durum,
            inceleme.OncelikliUrun, inceleme.GorusNotu, inceleme.GuncellemeTarihi);
}
