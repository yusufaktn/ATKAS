using System.Text.Json;
using Business.Abstract;
using Business.Validation;
using Data.Abstract;
using Dto;
using NetTopologySuite.Geometries;

namespace Business.Concrete;

public sealed class UyduManager(IParselRepository parseller) : IUyduService
{
    private static IsKuraliException Gecersiz(string mesaj) =>
        new(IsKuraliHatasi.GecersizIstek, mesaj);

    public async Task<List<double[]>?> SiniriHazirla(UyduSorgusu istek, string eposta)
    {
        Dogrula(istek, DateOnly.FromDateTime(DateTime.UtcNow));
        var tarla = await parseller.Bul(istek.Id!.Value);
        if (tarla == null || tarla.OrnekMi || string.IsNullOrWhiteSpace(eposta) || tarla.SahipEposta != eposta)
            return null;
        return Koordinatlar(tarla.PoligonKoordidantJson);
    }

    public static void Dogrula(UyduSorgusu istek, DateOnly bugun)
    {
        if (!istek.Onay || istek.Sensor is not ("s2" or "s1" or "s3" or "ls" or "smap" or "modis" or "modist"))
            throw Gecersiz("Uydu seçimi ve veri paylaşım onayı gerekli.");
        var gun = istek.End.DayNumber - istek.Start.DayNumber;
        var ustSinir = istek.Sensor switch { "s3" => 31, "s2" => 366, _ => 90 };
        if (gun < 1 || gun > ustSinir || istek.Start.Year < 2013 || istek.End > bugun.AddDays(1))
            throw Gecersiz("Geçerli bir tarih aralığı seçin.");
        if (istek.Id is not > 0) throw Gecersiz("Önce tarlayı kaydedin.");
    }

    public static List<double[]> Koordinatlar(string? poligon)
    {
        const string hata = "Geçerli bir tarla sınırı gerekli.";
        double[][]? noktalar;
        try { noktalar = JsonSerializer.Deserialize<double[][]>(poligon ?? "[]"); }
        catch (JsonException) { throw Gecersiz(hata); }
        if (noktalar is not { Length: >= 3 and <= 2000 } ||
            noktalar.Any(p => p is not { Length: 2 } || Math.Abs(p[0]) > 90 || Math.Abs(p[1]) > 180))
            throw Gecersiz(hata);

        // Kayıtta enlem önce gelir. Uydu işlemcisi kapalı bir boylam-enlem halkası bekler.
        var coords = noktalar.Select(p => new[] { p[1], p[0] }).ToList();
        if (!coords[0].SequenceEqual(coords[^1])) coords.Add(coords[0]);
        if (coords.Count < 4 || !new Polygon(new LinearRing(
            coords.Select(p => new Coordinate(p[0], p[1])).ToArray())).IsValid)
            throw Gecersiz(hata);

        const double radyan = Math.PI / 180;
        var alan = 0d;
        for (var i = 1; i < coords.Count; i++)
            alan += (coords[i][0] - coords[i - 1][0]) * radyan *
                (Math.Sin(coords[i][1] * radyan) + Math.Sin(coords[i - 1][1] * radyan));
        if (Math.Abs(alan) * 6371000d * 6371000d / 2 is < 100 or > 5000000)
            throw Gecersiz("Uydu analizi için 0,1–5000 dekar arasında bir tarla seçin.");
        return coords;
    }
}
