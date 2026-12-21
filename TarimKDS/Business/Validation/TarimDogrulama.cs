using System.Text.Json;
using Dto;

namespace Business.Validation;

internal static class TarimDogrulama
{
    public static string? Parsel(ParselDto istek)
    {
        if (istek.Id is <= 0) return "Parsel kimliği pozitif olmalıdır.";
        if (string.IsNullOrWhiteSpace(istek.ParselAdi)) return "Parsel adı gereklidir.";
        if (istek.AlanDekar is double alan && (!double.IsFinite(alan) || alan <= 0))
            return "Parsel alanı pozitif olmalıdır.";
        return Poligon(istek.PoligonKoordinatJson) ?? Toprak(istek.Toprak);
    }

    public static string? Toprak(Toprak? toprak)
    {
        if (toprak is null) return null;
        if (toprak.EceDsM is double ec && (!double.IsFinite(ec) || ec < 0))
            return "ECe negatif olamaz.";
        if (toprak.OncekiUrun?.Length > 100) return "Önceki ürün en fazla 100 karakter olabilir.";
        if (toprak.PhDegeri is double ph && !(ph >= 0 && ph <= 14))
            return "Toprak pH değeri 0 ile 14 arasında olmalıdır.";
        if (toprak.OrganikMaddeYuzdesi is double oran && !(oran >= 0 && oran <= 100))
            return "Organik madde yüzdesi 0 ile 100 arasında olmalıdır.";
        if (toprak.ToprakTeksturu?.Length > 50)
            return "Toprak tekstürü en fazla 50 karakter olabilir.";
        return null;
    }

    private static string? Poligon(string? deger)
    {
        try
        {
            using var json = JsonDocument.Parse(deger ?? "[]");
            var dizi = json.RootElement;
            if (dizi.ValueKind == JsonValueKind.Array &&
                (dizi.GetArrayLength() == 0 || (dizi.GetArrayLength() >= 3 && dizi.EnumerateArray().All(NoktaGecerli))))
                return null;
        }
        catch (JsonException)
        {
            return "Poligon koordinatları geçerli JSON olmalıdır.";
        }

        return "Poligon boş olmalı veya en az üç geçerli enlem ve boylam çifti içermelidir.";
    }

    private static bool NoktaGecerli(JsonElement nokta) =>
        nokta.ValueKind == JsonValueKind.Array && nokta.GetArrayLength() == 2 &&
        KoordinatGecerli(nokta[0], 90) && KoordinatGecerli(nokta[1], 180);

    private static bool KoordinatGecerli(JsonElement deger, int sinir) =>
        deger.ValueKind == JsonValueKind.Number && deger.TryGetDouble(out var sayi) && sayi >= -sinir && sayi <= sinir;
}
