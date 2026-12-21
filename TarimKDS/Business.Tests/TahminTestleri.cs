using Business;
using Dto;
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
    public void EksikGunSifirSayilmaz() =>
        Assert.Equal("Eksik", HavaTahmini.Coz("{}", new DateOnly(2026, 12, 21)).Durum);
}
