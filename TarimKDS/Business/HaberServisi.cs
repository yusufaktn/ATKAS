using System.Globalization;
using System.Xml;
using System.Xml.Linq;
using Dto;

namespace Business;

public class HaberServisi(HttpClient http)
{
    private const string Rss = "https://news.google.com/rss/search?q=";
    private const string Turkiye = Rss + "tar%C4%B1m+%C3%A7ift%C3%A7i+when:14d&hl=tr&gl=TR&ceid=TR:tr";
    private static readonly string[] Dunya = ["US", "GB", "IN", "ZA", "AU"];

    public async Task<HaberBulteni> Yenile(HaberBulteni? eski, DateTimeOffset simdi, CancellationToken token)
    {
        var tr = Oku(Turkiye, eski?.Turkiye, simdi, token);
        var kaynaklar = await Task.WhenAll(Dunya.Select(ulke => Oku(
            Rss + $"agriculture+farmers+when:14d&hl=en-{ulke}&gl={ulke}&ceid={ulke}:en",
            null, simdi, token)));
        var kesinti = kaynaklar.All(k => k.Kesinti);
        var haberler = kaynaklar.SelectMany(k => k.Haberler).Concat(eski?.Dunya.Haberler ?? []);
        return new(await tr, new(Sec(haberler, simdi), kesinti ? eski?.Dunya.SonBasari : simdi, kesinti));
    }

    private async Task<HaberAkisi> Oku(string adres, HaberAkisi? eski, DateTimeOffset simdi, CancellationToken token)
    {
        var onceki = eski?.Haberler ?? [];
        try
        {
            using var yanit = await http.GetAsync(adres, token);
            yanit.EnsureSuccessStatusCode();
            using var akis = await yanit.Content.ReadAsStreamAsync(token);
            using var xml = XmlReader.Create(akis, new XmlReaderSettings {
                DtdProcessing = DtdProcessing.Prohibit, MaxCharactersInDocument = 2_000_000
            });
            var haberler = XDocument.Load(xml).Descendants("item").Select(Ayikla).OfType<TarimHaberi>();
            var yeni = Sec(haberler, simdi);
            if (yeni.Length > 0)
                return new(Sec(yeni.Concat(onceki), simdi), simdi, false);
        }
        catch (Exception e) when (!token.IsCancellationRequested &&
            e is HttpRequestException or OperationCanceledException or XmlException or IOException)
        {
            // Diğer akışı ve daha önce doğrulanmış haberleri koru.
        }
        return new(Sec(onceki, simdi), eski?.SonBasari, true);
    }

    private static TarimHaberi[] Sec(IEnumerable<TarimHaberi> haberler, DateTimeOffset simdi) =>
        haberler.Where(h => h.Tarih >= simdi.AddDays(-14) && h.Tarih <= simdi)
            .OrderByDescending(h => h.Tarih).DistinctBy(h => h.Url)
            .DistinctBy(h => h.Baslik, StringComparer.OrdinalIgnoreCase)
            .GroupBy(h => h.Tarih.ToOffset(TimeSpan.FromHours(3)).Date)
            .SelectMany(g => g.Take(20)).ToArray();

    private static TarimHaberi? Ayikla(XElement item)
    {
        var baslik = item.Element("title")?.Value.Trim();
        var kaynak = item.Element("source")?.Value.Trim();
        var url = item.Element("link")?.Value.Trim();
        if (baslik is not { Length: > 0 and <= 500 } || kaynak is not { Length: > 0 and <= 150 } ||
            !Uri.TryCreate(url, UriKind.Absolute, out var link) || link.Scheme != "https" ||
            link.Host != "news.google.com" || link.UserInfo.Length != 0 || !link.IsDefaultPort ||
            !link.AbsolutePath.StartsWith("/rss/articles/", StringComparison.Ordinal) ||
            !DateTimeOffset.TryParse(item.Element("pubDate")?.Value, CultureInfo.InvariantCulture,
                DateTimeStyles.AdjustToUniversal, out var tarih)) return null;
        var sonEk = " - " + kaynak;
        if (baslik.EndsWith(sonEk, StringComparison.Ordinal)) baslik = baslik[..^sonEk.Length].Trim();
        return baslik.Length == 0 ? null : new(baslik, kaynak, link.AbsoluteUri, tarih);
    }
}
