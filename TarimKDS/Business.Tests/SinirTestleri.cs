using Business.Concrete;
using Xunit;

namespace Business.Tests;

public class SinirTestleri
{
    private const string Katman = """
        {"type":"Polygon","coordinates":[[[26,40],[27,40],[27,41],[26,41],[26,40]],
        [[26.4,40.4],[26.4,40.6],[26.6,40.6],[26.6,40.4],[26.4,40.4]]]}
        """;

    [Theory]
    [InlineData("[[40.34,26.68],[40.341,26.68],[40.34,26.681]]", "Iceride")]
    [InlineData("[[41.1,26.1],[40.2,26.2],[40.3,26.1]]", "Disarida")]
    [InlineData("[[40.1,26.1],[40.1,26.9],[40.9,26.9],[40.9,26.1]]", "Disarida")]
    [InlineData("[[40,26],[41,27],[41,26],[40,27]]", "Gecersiz")]
    [InlineData("[[40,26],[41,27]]", "Gecersiz")]
    [InlineData("[]", "CizimYok")]
    public void PoligonDurumu(string poligon, string durum) =>
        Assert.Equal(durum, new SinirServisi(Katman).Dogrula(poligon).Durum);

    [Theory]
    [InlineData(null)]
    [InlineData("bozuk")]
    public void EksikKatmanOnayVermez(string? katman) =>
        Assert.Equal("KatmanYok", new SinirServisi(katman).Dogrula("[[40,26],[40,27],[41,27]]").Durum);
}
