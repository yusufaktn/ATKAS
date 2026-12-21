namespace Dto;

public record Toprak(double? PhDegeri, double? OrganikMaddeYuzdesi, string? ToprakTeksturu, bool TahlilYok = false,
    double? EceDsM = null, bool? Sulanabilir = null, string? OncekiUrun = null);
