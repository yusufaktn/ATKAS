using Dto;
using Entity;
using Xunit;

namespace Business.Tests;

public class ToprakTestleri
{
    [Fact]
    public void TarlaVeSulamaKisitlariBahcePuanindanOnceUygulanir()
    {
        var t = new Toprak(7, 3, "Tınlı", Sulanabilir: true, AraziKullanimi: "tarla");
        Assert.False(Uygunluk.AraziyeUyar(t, Seftali));
        Assert.False(Uygunluk.AraziyeUyar(t with { AraziKullanimi = null, OncekiUrun = "Arpa" }, Seftali));
        Assert.False(Uygunluk.AraziyeUyar(t with { AraziKullanimi = "bahce", Sulanabilir = false }, Seftali));
        Assert.True(Uygunluk.AraziyeUyar(t with { AraziKullanimi = "bahce" }, Seftali));
        var parsel = new Parsel();
        var kosullar = t with { EkimDonemi = "2027-04", Sulanabilir = false, OncekiUrun = "Arpa" };
        var dto = new ParselDto(null, "Deneme", null, 40, 26, "[]", null, kosullar);
        Business.Mapping.ParselEsleme.Uygula(dto, parsel, null);
        Assert.Equal(kosullar, Business.Mapping.ParselEsleme.Olustur(parsel).Toprak);
    }

    private static readonly UrunKriteri Seftali = new()
    {
        UrunAdi = "Şeftali", Kategori = "Meyve Bahçesi",
        MinIdealPh = 6, MaxIdealPh = 7, MinToleransPh = 5.5, MaxToleransPh = 7.6,
        MinOrganikMadde = 1.5, IdealOrganikMadde = 2.5, IdealTopraklar = ["Tınlı", "Kumlu-Tınlı"],
        UygunTopraklar = ["Killi-Tınlı"], MinIdealSicaklik = 13, MaxIdealSicaklik = 17.5,
        MinYagisMm = 480, MaxYagisMm = 850, DonHassasiyeti = "Orta"
    };

    [Fact]
    public void EkKosullarPuaniDegistirmez()
    {
        var toprak = new Toprak(7, 3, "Tınlı");
        var ek = toprak with { EcDegeri = 1, EcYontemi = "ece", Sulanabilir = true, OncekiUrun = "Buğday" };
        var iklim = IklimServisi.Varsayilan;
        var once = Uygunluk.Hesapla(toprak, iklim, [Seftali]).Sonuclar.Single();
        var sonra = Uygunluk.Hesapla(ek, iklim, [Seftali]).Sonuclar.Single();
        Assert.True(once.IleSkoru > 0);
        Assert.Equal(once.IleSkoru, sonra.IleSkoru);
        var eksik = Uygunluk.Hesapla(ek with { TahlilYok = true }, iklim, [Seftali]);
        Assert.True(eksik.EksikToprakVerisi);
        Assert.Equal("EksikVeri", eksik.Sonuclar.Single().TasfiyeDurumu);
    }
}
