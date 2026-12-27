using System.ComponentModel.DataAnnotations;

namespace Dto;

public record ParselDto(int? Id, [Required, StringLength(120)] string ParselAdi, [StringLength(80)] string? KoyMahalle,
    [Range(-90, 90)] double MerkezEnlem, [Range(-180, 180)] double MerkezBoylam,
    string? PoligonKoordinatJson, double? AlanDekar, Toprak? Toprak, bool OrnekMi = false,
    DateOnly? KayitTarihi = null, string? SahipEposta = null, MuhendisIncelemesiDto? MuhendisIncelemesi = null,
    UretimTakvimiDto? Takvim = null);

public record UretimTakvimiDto(int Surum, TakvimIslemiDto[] Islemler, int HatirlatmaGun = 3);
public record TakvimIslemiDto(string Id, DateOnly Tarih, string Durum, string? Baslik = null, string? Urun = null);
