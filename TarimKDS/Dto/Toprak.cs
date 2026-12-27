namespace Dto;

public record Toprak(double? PhDegeri, double? OrganikMaddeYuzdesi, string? ToprakTeksturu, bool TahlilYok = false,
    double? EcDegeri = null, bool? Sulanabilir = null, string? OncekiUrun = null,
    string? EcYontemi = null, string? EkiliUrun = null, int? EkiliYil = null,
    string? AraziKullanimi = null, string? EkimDonemi = null,
    string? UretimAmaci = null, DateOnly? EkimTarihi = null, double? BeklenenVerim = null,
    string? BitkiSagligi = null, string? HastalikRiski = null, DateOnly? GozlemTarihi = null);
