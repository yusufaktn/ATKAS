using Business.Concrete;
using Business.Validation;
using Dto;
using Xunit;

namespace Business.Tests;

public class UyduTestleri
{
    private static readonly DateOnly Bugun = new(2026, 12, 27);
    private static readonly UyduSorgusu Sorgu = new(1, "s2", Bugun.AddDays(-10), Bugun, true);

    [Theory]
    [InlineData("s2", 366)]
    [InlineData("s3", 31)]
    [InlineData("ls", 90)]
    public void SensorunGunSiniriKorunur(string sensor, int gun)
    {
        var istek = Sorgu with { Sensor = sensor, Start = Bugun.AddDays(-gun) };
        UyduManager.Dogrula(istek, Bugun);
        Assert.Throws<IsKuraliException>(() =>
            UyduManager.Dogrula(istek with { Start = istek.Start.AddDays(-1) }, Bugun));
    }

    [Fact]
    public void OnayKayitVeTarihGerekli()
    {
        foreach (var hatali in new[] { Sorgu with { Onay = false }, Sorgu with { Id = null },
            Sorgu with { Sensor = "?" }, Sorgu with { Start = Bugun }, Sorgu with { End = Bugun.AddDays(2) } })
            Assert.Equal(IsKuraliHatasi.GecersizIstek,
                Assert.Throws<IsKuraliException>(() => UyduManager.Dogrula(hatali, Bugun)).Hata);
    }

    [Fact]
    public void HalkaBirKezKapanirVeBoylamOnceGelir()
    {
        const string noktalar = "[40.34,26.68],[40.341,26.68],[40.34,26.681]";
        foreach (var json in new[] { $"[{noktalar}]", $"[{noktalar},[40.34,26.68]]" })
        {
            var alan = UyduManager.Koordinatlar(json);
            Assert.Equal(4, alan.Count);
            Assert.Equal(new[] { 26.68, 40.34 }, alan[0]);
            Assert.Equal(alan[0], alan[^1]);
        }
    }

    [Theory]
    [InlineData("bozuk")]
    [InlineData("[[40,26],null,[41,27]]")]
    [InlineData("[[40,26],[40.00001,26],[40,26.00001]]")]
    [InlineData("[[40,26],[41,26],[40,27]]")]
    [InlineData("[[40,26],[40.003,26.003],[40,26.003],[40.002,26]]")]
    public void GecersizSinirSaglayiciyaGitmez(string sinir) =>
        Assert.Throws<IsKuraliException>(() => UyduManager.Koordinatlar(sinir));
}
