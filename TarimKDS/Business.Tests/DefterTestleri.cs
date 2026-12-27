using Business.Concrete;
using Business.Validation;
using Dto;
using Entity;
using Xunit;

namespace Business.Tests;

public class DefterTestleri
{
    [Fact]
    public void FarkliHesapVeOrnekParselReddedilir()
    {
        var parsel = new Parsel { SahipEposta = "a@example.test" };
        DefterManager.Yetki(parsel, "a@example.test", false);
        Assert.Throws<IsKuraliException>(() => DefterManager.Yetki(parsel, "b@example.test", false));
        parsel.OrnekMi = true;
        Assert.Throws<IsKuraliException>(() => DefterManager.Yetki(parsel, "a@example.test", true));
    }

    [Fact]
    public void OndalikTutarVeHasatAyrilir()
    {
        var kayit = new DefterKaydi { Tur = "gider", Miktar = 2.5m, BirimFiyati = 1.01m };
        Assert.Equal(2.53m, DefterManager.Esleme(kayit).Tutar);
        kayit.Tur = "hasat";
        Assert.Null(DefterManager.Esleme(kayit).Tutar);
    }

    [Fact]
    public void FarkliYilReddedilir()
    {
        var veri = new DefterIstegi(new DateOnly(2025, 5, 1), "gelir", "Arpa", 1, "kg", 12, null);
        Assert.Throws<IsKuraliException>(() => DefterManager.Dogrula(veri, 2026));
    }
}
