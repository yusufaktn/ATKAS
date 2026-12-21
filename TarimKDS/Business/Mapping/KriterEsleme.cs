using System.Text.Json;
using Dto;
using Entity;

namespace Business.Mapping;

public static class KriterEsleme
{
    public static KriterDto Olustur(UrunKriteri k) => new(k.UrunAdi, k.Kategori, k.MinIdealPh, k.MaxIdealPh,
        k.MinToleransPh, k.MaxToleransPh, k.MinOrganikMadde, k.IdealOrganikMadde, k.IdealTopraklar,
        k.UygunTopraklar, k.MinIdealSicaklik, k.MaxIdealSicaklik, k.MinYagisMm, k.MaxYagisMm,
        k.DonHassasiyeti, JsonSerializer.Deserialize<KriterNotlari>(k.NotlarJson)!);

    public static void Uygula(KriterDto dto, UrunKriteri k)
    {
        k.UrunAdi = dto.UrunAdi;
        k.Kategori = dto.Kategori;
        k.MinIdealPh = dto.PhIdealMin;
        k.MaxIdealPh = dto.PhIdealMax;
        k.MinToleransPh = dto.PhToleransMin;
        k.MaxToleransPh = dto.PhToleransMax;
        k.MinOrganikMadde = dto.MinOrganikMadde;
        k.IdealOrganikMadde = dto.IdealOrganikMadde;
        k.IdealTopraklar = dto.IdealTopraklar;
        k.UygunTopraklar = dto.UygunTopraklar;
        k.UygunToprakTeksturleri = string.Join(",", dto.IdealTopraklar.Concat(dto.UygunTopraklar).Distinct());
        k.MinIdealSicaklik = dto.SicaklikIdealMin;
        k.MaxIdealSicaklik = dto.SicaklikIdealMax;
        k.MinYagisMm = dto.YagisIdealMin;
        k.MaxYagisMm = dto.YagisIdealMax;
        k.DonHassasiyeti = dto.DonHassasiyeti;
        k.NotlarJson = JsonSerializer.Serialize(dto.Notlar);
    }
}
