using Dto;
using Entity;
using Xunit;

namespace Business.Tests;

public class ToprakTestleri
{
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
