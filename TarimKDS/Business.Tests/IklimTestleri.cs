using Business;
using System.Net;
using System.Net.Http.Json;
using Xunit;

namespace Business.Tests;

public class IklimTestleri
{
    private sealed class Arsiv(bool eksik) : HttpMessageHandler
    {
        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken token)
        {
            if (request.RequestUri!.Host != "archive-api.open-meteo.com")
                return Task.FromResult(new HttpResponseMessage(HttpStatusCode.ServiceUnavailable));
            var ilk = new DateOnly(2021, 1, 1);
            var tarihler = Enumerable.Range(0, 1826).Select(ilk.AddDays).ToArray();
            var daily = new {
                time = tarihler,
                temperature_2m_mean = tarihler.Select(t => t.Month + 2),
                temperature_2m_min = tarihler.Select(t => t.Month == 1 || t.Day == 1 ? 0 : 1),
                precipitation_sum = tarihler.Select(t => eksik && t.Day == 3 ? (double?)null : 1)
            };
            return Task.FromResult(new HttpResponseMessage(HttpStatusCode.OK) { Content = JsonContent.Create(new { daily }) });
        }
    }

    [Fact]
    public async Task AylikToplamlarArtikGunuVeSifirDereceyiIcerir()
    {
        using var http = new HttpClient(new Arsiv(false));
        var sonuc = await new IklimServisi(http).Getir(40.34, 26.68);
        var aylar = Assert.IsType<Dto.AylikIklim[]>(sonuc.AylikOrtalamalar);
        Assert.Equal(Enumerable.Range(1, 12), aylar.Select(a => a.Ay));
        Assert.Equal(28.2, aylar[1].YagisMm);
        Assert.Equal(4, aylar[1].Sicaklik);
        Assert.Equal(31, aylar[0].DonluGun);
        Assert.Equal(1, aylar[2].DonluGun);
        Assert.Equal("Düşük", sonuc.DonRiski);
    }

    [Fact]
    public async Task EksikArsivdeAylikGrafikUretilmez()
    {
        using var http = new HttpClient(new Arsiv(true));
        Assert.Null((await new IklimServisi(http).Getir(40.34, 26.68)).AylikOrtalamalar);
    }
}
