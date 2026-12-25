using Dto;
using System.Globalization;
using System.Net.Http.Json;
using System.Text.Json;

namespace Business;

public class IklimServisi(HttpClient http)
{
    private static readonly CultureInfo Turkce = CultureInfo.GetCultureInfo("tr-TR");
    public static readonly Iklim Varsayilan = new(15.4, 4.8, 624, "Düşük", "Lapseki Bölgesel İklim Referansı",
        "Son 5 yıl Lapseki ortalaması",
        [new("Pzt", "24 Kas", 12.4, 1.2), new("Sal", "25 Kas", 13.1, 0),
         new("Çar", "26 Kas", 11.8, 6.4), new("Per", "27 Kas", 10.6, 11.2),
         new("Cum", "28 Kas", 11.9, 2), new("Cmt", "29 Kas", 13.5, 0), new("Paz", "30 Kas", 14.2, 0.4)]);

    public async Task<TahminSonucu> Tahmin(double lat, double lng, CancellationToken iptal)
    {
        var konum = FormattableString.Invariant($"latitude={lat:F4}&longitude={lng:F4}&timezone=Europe/Istanbul");
        const string alanlar = "&forecast_days=7&hourly=relative_humidity_2m,weather_code" +
            "&daily=temperature_2m_min,temperature_2m_max,precipitation_sum,wind_gusts_10m_max,et0_fao_evapotranspiration,weather_code";
        try
        {
            var veri = await http.GetStringAsync("https://api.open-meteo.com/v1/forecast?" + konum + alanlar, iptal);
            var zaman = TimeZoneInfo.ConvertTimeBySystemTimeZoneId(DateTime.UtcNow, "Europe/Istanbul");
            return HavaTahmini.Coz(veri, DateOnly.FromDateTime(zaman));
        }
        catch (HttpRequestException) { return new("Ulasilamiyor", []); }
        catch (OperationCanceledException) when (!iptal.IsCancellationRequested) { return new("Ulasilamiyor", []); }
    }

    public async Task<Iklim> Getir(double lat, double lng)
    {
        var konum = FormattableString.Invariant($"latitude={lat:F4}&longitude={lng:F4}&timezone=Europe/Istanbul");
        var tarihsel = GunleriGetir($"https://archive-api.open-meteo.com/v1/archive?{konum}&start_date=2021-01-01&end_date=2025-12-31&daily=temperature_2m_mean,temperature_2m_min,precipitation_sum");
        var haftalik = GunleriGetir($"https://api.open-meteo.com/v1/forecast?{konum}&past_days=6&forecast_days=1&daily=temperature_2m_mean,precipitation_sum");

        var trend = (await haftalik).Where(g => g.Sicaklik.HasValue)
            .Select(g => new IklimNoktasi(g.Tarih.ToString("ddd", Turkce), g.Tarih.ToString("dd MMM", Turkce),
                Math.Round(g.Sicaklik!.Value, 1), Math.Round(g.Yagis ?? 0, 1))).ToArray();
        if (trend.Length < 4) trend = Varsayilan.HaftalikTrend!;

        var gunler = await tarihsel;
        // Eksik günleri sıfır yağış veya donsuz gün olarak sayma.
        var baslangic = new DateOnly(2021, 1, 1);
        var bitis = new DateOnly(2026, 1, 1);
        if (gunler.Length != bitis.DayNumber - baslangic.DayNumber ||
            gunler.Where((g, i) => g.Tarih != baslangic.AddDays(i) ||
                g.Sicaklik is null || g.Minimum is null || g.Yagis is null or < 0).Any())
            return Varsayilan with { HaftalikTrend = trend };

        double yil = bitis.Year - baslangic.Year;
        var aylar = gunler.GroupBy(g => g.Tarih.Month).OrderBy(g => g.Key)
            .Select(ay => new AylikIklim(ay.Key,
                Math.Round(ay.Sum(g => g.Yagis!.Value) / yil, 1),
                Math.Round(ay.Average(g => g.Sicaklik!.Value), 1),
                ay.Count(g => g.Minimum <= 0) / yil)).ToArray();
        var don = gunler.Count(g => (g.Tarih.Month is 3 or 4) && g.Minimum <= 0) / yil;
        return new(Math.Round(gunler.Average(g => g.Sicaklik!.Value), 1),
            Math.Round(gunler.Average(g => g.Minimum!.Value), 1),
            Math.Round(gunler.Sum(g => g.Yagis!.Value) / yil),
            don >= 6 ? "Yüksek" : don >= 2.5 ? "Orta" : "Düşük",
            "Open-Meteo Tarihsel İklim Servisi", "2021–2025 (5 yıllık tarla konumu ortalaması)", trend, aylar);
    }

    private async Task<Gun[]> GunleriGetir(string url)
    {
        try
        {
            var json = await http.GetFromJsonAsync<JsonElement>(url);
            var daily = json.GetProperty("daily");
            return daily.GetProperty("time").EnumerateArray().Select((tarih, index) => new Gun(
                DateOnly.ParseExact(tarih.GetString()!, "yyyy-MM-dd", CultureInfo.InvariantCulture),
                Oku(daily, "temperature_2m_mean", index), Oku(daily, "temperature_2m_min", index),
                Oku(daily, "precipitation_sum", index))).ToArray();
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or JsonException
            or KeyNotFoundException or InvalidOperationException or FormatException)
        {
            return [];
        }
    }

    private static double? Oku(JsonElement daily, string alan, int index) =>
        daily.TryGetProperty(alan, out var dizi) && index < dizi.GetArrayLength() &&
        dizi[index].ValueKind == JsonValueKind.Number ? dizi[index].GetDouble() : null;

    private record Gun(DateOnly Tarih, double? Sicaklik, double? Minimum, double? Yagis);
}
