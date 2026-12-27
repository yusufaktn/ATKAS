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
                t.EcDegeri, t.Sulanabilir, t.OncekiUrun, t.EcYontemi, t.EkiliUrun, t.EkiliYil,
                t.AraziKullanimi, t.EkimDonemi, t.UretimAmaci, t.EkimTarihi, t.BeklenenVerim,
                t.BitkiSagligi, t.HastalikRiski, t.GozlemTarihi),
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

        if (dto.Toprak is { } toprak)
        {
            var analiz = parsel.ToprakAnalizleri.OrderByDescending(t => t.Id).FirstOrDefault();
            if (analiz is null)
            {
                analiz = new ToprakAnalizi();
                parsel.ToprakAnalizleri.Add(analiz);
            }
            analiz.PhDegeri = toprak.PhDegeri;
            analiz.OrganikMaddeYuzdesi = toprak.OrganikMaddeYuzdesi;
            analiz.ToprakTeksturu = toprak.ToprakTeksturu;
            analiz.EcDegeri = toprak.TahlilYok ? null : toprak.EcDegeri;
            analiz.EcYontemi = toprak.TahlilYok ? null : toprak.EcYontemi;
            analiz.EkiliUrun = toprak.EkiliUrun?.Trim();
            analiz.EkiliYil = toprak.EkimTarihi?.Year ?? toprak.EkiliYil;
            analiz.UretimAmaci = toprak.UretimAmaci;
            analiz.EkimTarihi = toprak.EkimTarihi;
            analiz.BeklenenVerim = toprak.BeklenenVerim;
            analiz.BitkiSagligi = toprak.BitkiSagligi;
            analiz.HastalikRiski = toprak.HastalikRiski;
            analiz.GozlemTarihi = toprak.GozlemTarihi;
            analiz.AraziKullanimi = toprak.AraziKullanimi;
            analiz.EkimDonemi = toprak.EkimDonemi;
            analiz.Sulanabilir = toprak.Sulanabilir;
            analiz.OncekiUrun = toprak.OncekiUrun?.Trim();
            analiz.TahlilYok = toprak.TahlilYok;
            analiz.Update();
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
