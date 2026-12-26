using Business;
using Dto;
using System.Net;
using Xunit;

namespace Business.Tests;

public class HaberCeviriTestleri
{
    private sealed class Yanit(string json) : HttpMessageHandler
    {
        public int Sayac;
        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken token)
        {
            Sayac++;
            Assert.DoesNotContain("Yerel", request.RequestUri!.Query);
            return Task.FromResult(new HttpResponseMessage(HttpStatusCode.OK) { Content = new StringContent(json) });
        }
    }

    private static HaberBulteni Ornek()
    {
        var an = DateTimeOffset.UtcNow;
        TarimHaberi Haber(string ad) => new(ad, "Ajans", "https://example.com/" + ad, an);
        return new(new([Haber("Yerel")],an,false),new([Haber("Rain"),Haber("Wheat")],an,false));
    }

    [Fact]
    public async Task Ceviri_sirayi_korur_ve_tekrar_istenmez()
    {
        var yanit = new Yanit("""[[["Yağmur\n","Rain\n"],["Buğday","Wheat"]]]""");
        using var http = new HttpClient(yanit);
        var servis = new HaberCevirisi(http);
        var ilk = await servis.Cevir(Ornek(), null, _=>{}, default);
        var son = await servis.Cevir(Ornek(), ilk, _=>{}, default);
        Assert.Equal(1, yanit.Sayac);
        Assert.Equal("Yağmur",son.Dunya.Haberler[0].Turkce);
        Assert.Equal("Buğday",son.Dunya.Haberler[1].Turkce);
        Assert.Equal("Wheat",son.Dunya.Haberler[1].Baslik);
        Assert.Null(son.Turkiye.Haberler[0].Turkce);
    }

    [Theory]
    [InlineData("invalid")]
    [InlineData("[[[\"Tek başlık\"]]]")]
    public async Task Hatali_cevap_basliklari_karistirmaz(string json)
    {
        using var http = new HttpClient(new Yanit(json));
        var son = await new HaberCevirisi(http).Cevir(Ornek(),null,_=>{},default);
        Assert.Equal(2,son.Dunya.Haberler.Length);
        Assert.All(son.Dunya.Haberler,h=>Assert.Null(h.Turkce));
    }
}
