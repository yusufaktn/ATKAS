namespace Dto;

public record Iklim(double YillikOrtalamaSicaklik, double MinimumSicaklikOrtalamasi,
    double YillikToplamYagisMm, string DonRiski = "Düşük", string? VeriKaynagi = null,
    string? DonemAciklamasi = null, IklimNoktasi[]? HaftalikTrend = null,
    AylikIklim[]? AylikOrtalamalar = null);

public record AylikIklim(int Ay, double YagisMm, double Sicaklik, double DonluGun);
