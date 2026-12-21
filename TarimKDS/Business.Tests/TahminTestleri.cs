using Business;
using System.Text.Json;
using Xunit;

namespace Business.Tests;

public class TahminTestleri
{
    [Fact]
    public void EsiklerDahilVeDoluAyrilir()
    {
        var sonuc = HavaTahmini.Uyarilar(2, 35, 25, 50, 8, 96);
        Assert.Contains("Don riski", sonuc);
        Assert.Contains("Dolu riski", sonuc);
        Assert.Equal(6, sonuc.Length);
    }

    [Fact]
    public void NormalGunUyariUretmez() =>
        Assert.Empty(HavaTahmini.Uyarilar(10, 20, 0, 12, 10, 0));

    [Fact]
    public void TarihVeSaatlerTamOlmali()
    {
        var bugun = new DateOnly(2026, 12, 21);
        var gunler = Enumerable.Range(0, 7).Select(i => bugun.AddDays(i)).ToArray();
        var saatler = Enumerable.Range(0, 168)
            .Select(i => bugun.ToDateTime(TimeOnly.MinValue).AddHours(i)).ToArray();
        var hava = new
        {
            daily = new
            {
                time = gunler,
                temperature_2m_min = Enumerable.Repeat(4, 7),
                temperature_2m_max = Enumerable.Repeat(20, 7),
                precipitation_sum = new int[7],
                wind_gusts_10m_max = new int[7],
                et0_fao_evapotranspiration = new int[7],
                weather_code = new int[7]
            },
            hourly = new
            {
                time = saatler,
                relative_humidity_2m = new int[168],
                weather_code = new int[168]
            }
        };
        var json = JsonSerializer.Serialize(hava);
        Assert.Equal("Guncel", HavaTahmini.Coz(json, bugun).Durum);
        Assert.Equal("Eski", HavaTahmini.Coz(json, bugun.AddDays(1)).Durum);
        saatler[2] = saatler[1];
        Assert.Equal("Eksik", HavaTahmini.Coz(JsonSerializer.Serialize(hava), bugun).Durum);
    }

    [Fact]
    public void EksikGunSifirSayilmaz() =>
        Assert.Equal("Eksik", HavaTahmini.Coz("{}", new DateOnly(2026, 12, 21)).Durum);
}
