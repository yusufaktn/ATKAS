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
        if (toprak.EcDegeri is double ec && (!double.IsFinite(ec) || ec < 0))
            return "EC negatif olamaz.";
        if (toprak.EcYontemi is not (null or "ece" or "25" or "5" or "yok"))
            return "EC ölçüm yöntemi geçersiz.";
        if (toprak.EkiliUrun?.Length > 100 || toprak.EkiliYil is < 1000 or > 9999)
            return "Ekili ürün veya yıl geçersiz.";
        var bugun = DateOnly.FromDateTime(DateTime.UtcNow.AddHours(3));
        if (toprak.UretimAmaci is not (null or "ekili" or "oneri"))
            return "Üretim amacını kontrol edin.";
        if (toprak.UretimAmaci == "ekili")
        {
            if (string.IsNullOrWhiteSpace(toprak.EkiliUrun) || toprak.EkimTarihi is not { } ekim ||
                ekim > bugun || ekim.Year < 1000 || toprak.EkimDonemi != null ||
                (toprak.EkiliYil.HasValue && toprak.EkiliYil != ekim.Year))
                return "Ekili ürün adını ve gerçek ekim tarihini kontrol edin.";
            if (toprak.BeklenenVerim is double verim && (!double.IsFinite(verim) || verim <= 0 || verim > 1000000))
                return "Beklenen verimi kg/da cinsinden kontrol edin.";
            if (toprak.BitkiSagligi is not (null or "iyi" or "belirti" or "zayif") ||
                toprak.HastalikRiski is not (null or "dusuk" or "orta" or "yuksek") ||
                (toprak.BitkiSagligi != null || toprak.HastalikRiski != null) != toprak.GozlemTarihi.HasValue ||
                toprak.GozlemTarihi < ekim || toprak.GozlemTarihi > bugun)
                return "Gözlem bilgilerini ve tarihini kontrol edin.";
        }
        else if (toprak.EkimTarihi != null || toprak.BeklenenVerim != null || toprak.BitkiSagligi != null ||
            toprak.HastalikRiski != null || toprak.GozlemTarihi != null ||
            (toprak.UretimAmaci == "oneri" && (!string.IsNullOrWhiteSpace(toprak.EkiliUrun) || toprak.EkiliYil != null)))
            return "Ekili ürüne ait bilgiler yalnızca ürün takibinde kullanılabilir.";
        if (toprak.AraziKullanimi is not (null or "tarla" or "bahce" or "nadas" or "diger"))
            return "Arazi kullanımını kontrol edin.";
        if (toprak.EkimDonemi != null && !DateOnly.TryParseExact(toprak.EkimDonemi + "-01", "yyyy-MM-dd",
            System.Globalization.CultureInfo.InvariantCulture, System.Globalization.DateTimeStyles.None, out _))
            return "Ekim dönemini kontrol edin.";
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
