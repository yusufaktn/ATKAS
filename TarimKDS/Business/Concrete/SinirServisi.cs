using System.Text.Json;
using Business.Abstract;
using Dto;
using NetTopologySuite.Geometries;

namespace Business.Concrete;

public sealed class SinirServisi : ISinirServisi
{
    private readonly Geometry? sinir;

    public SinirServisi(string? geoJson)
    {
        if (string.IsNullOrWhiteSpace(geoJson)) return;
        try
        {
            using var belge = JsonDocument.Parse(geoJson);
            var veri = belge.RootElement;
            if (veri.GetProperty("type").GetString() == "Feature")
                veri = veri.GetProperty("geometry");

            var noktalar = veri.GetProperty("coordinates");
            Geometry? alan = veri.GetProperty("type").GetString() switch
            {
                "Polygon" => Poligon(noktalar),
                "MultiPolygon" => new MultiPolygon(noktalar.EnumerateArray().Select(Poligon).ToArray()),
                _ => null
            };
            if (alan is { IsValid: true, IsEmpty: false }) sinir = alan;
        }
        catch (Exception ex) when (ex is JsonException or InvalidOperationException or
            KeyNotFoundException or ArgumentException or FormatException or TopologyException)
        {
            // Kullanılamayan katman bir doğrulama sonucu üretmez.
        }
    }

    private static Polygon Poligon(JsonElement veri)
    {
        var halkalar = veri.EnumerateArray()
            .Select(h => new LinearRing(h.EnumerateArray().Select(p => Nokta(p, false)).ToArray()))
            .ToArray();
        if (halkalar.Length == 0) throw new FormatException();
        return new Polygon(halkalar[0], halkalar[1..]);
    }

    private static Coordinate Nokta(JsonElement p, bool enlemOnce)
    {
        if (p.GetArrayLength() != 2) throw new FormatException();
        var x = p[enlemOnce ? 1 : 0].GetDouble();
        var y = p[enlemOnce ? 0 : 1].GetDouble();
        if (x is < -180 or > 180 || y is < -90 or > 90) throw new FormatException();
        return new Coordinate(x, y);
    }

    public SinirSonucu Dogrula(string? poligon)
    {
        try
        {
            using var belge = JsonDocument.Parse(poligon ?? "[]");
            var dizi = belge.RootElement;
            if (dizi.GetArrayLength() == 0) return new("CizimYok");
            if (dizi.GetArrayLength() is < 3 or > 10000) return new("Gecersiz");
            var noktalar = dizi.EnumerateArray().Select(p => Nokta(p, true)).ToList();
            if (!noktalar[0].Equals2D(noktalar[^1])) noktalar.Add(noktalar[0]);
            var alan = new Polygon(new LinearRing(noktalar.ToArray()));
            if (!alan.IsValid || alan.Area <= 0) return new("Gecersiz");
            if (sinir is null) return new("KatmanYok");
            return new(sinir.Covers(alan) ? "Iceride" : "Disarida");
        }
        catch (Exception ex) when (ex is JsonException or InvalidOperationException or
            ArgumentException or FormatException or TopologyException)
        {
            return new("Gecersiz");
        }
    }
}
