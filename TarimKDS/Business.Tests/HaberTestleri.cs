using Business;
using System.Net;
using Xunit;

namespace Business.Tests;

public class HaberTestleri
{
    private static readonly DateTimeOffset Simdi = new(2026, 12, 26, 12, 0, 0, TimeSpan.Zero);
    private sealed class Rss : HttpMessageHandler
    {
        public bool Hata { get; set; }
        public string Yeni { get; set; } = "Ürün";
        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken token)
        {
            var tr = request.RequestUri!.Query.Contains("gl=TR");
            if (Hata && tr) return Task.FromResult(new HttpResponseMessage(HttpStatusCode.ServiceUnavailable));
            string Item(string ad, int gun, string adres = "https://news.google.com/rss/articles/") =>
                $"<item><title>{ad} - Ajans</title><source>Ajans</source><pubDate>{Simdi.AddDays(gun):R}</pubDate><link>{adres}{ad}</link></item>";
            var xml = "<rss><channel>" + Item("Eski", -15) + Item("Hafta", -8) + Item("Yarın", 1)
                + Item("Sahte", 0, "https://example.org/") + Item(Yeni, 0) + Item(Yeni, 0) + "</channel></rss>";
            return Task.FromResult(new HttpResponseMessage { Content = new StringContent(xml) });
        }
    }

    [Fact]
    public async Task Tarih_kaynak_siralama_ve_yenileme()
    {
        var rss = new Rss();
        using var http = new HttpClient(rss);
        var servis = new HaberServisi(http);
        var ilk = await servis.Yenile(null, Simdi, default);
        Assert.Equal(new[] {"Ürün", "Hafta"}, ilk.Turkiye.Haberler.Select(h=>h.Baslik));
        Assert.Equal(2, ilk.Dunya.Haberler.Length);
        rss.Hata = true;
        rss.Yeni = "Hasat";
        var sonra = await servis.Yenile(ilk, Simdi.AddMinutes(1), default);
        Assert.True(sonra.Turkiye.Kesinti);
        Assert.Equal(Simdi, sonra.Turkiye.SonBasari);
        Assert.Equal(2, sonra.Turkiye.Haberler.Length);
        Assert.Contains(sonra.Dunya.Haberler, h=>h.Baslik=="Hasat");
        var son = await servis.Yenile(sonra, Simdi.AddDays(15), default);
        Assert.Empty(son.Turkiye.Haberler);
    }
}
