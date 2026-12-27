using System.Text.Json;
using Dto;

namespace Business;

public class HaberCevirisi(HttpClient http)
{
    private const string Adres = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=tr&dt=t&q=";

    // Yalnızca herkese açık RSS başlıklarını gönder. Aynı başlığı her taramada yeniden çevirme.
    public async Task<HaberBulteni> Cevir(HaberBulteni bulten, HaberBulteni? eski,
        Action<HaberBulteni> ilkSayfa, CancellationToken token)
    {
        var bilinen = (eski?.Dunya.Haberler ?? []).Where(h => h.Turkce != null)
            .ToDictionary(h => h.Baslik, h => h.Turkce);
        var liste = bulten.Dunya.Haberler.Select(h =>
            h with { Turkce = bilinen.GetValueOrDefault(h.Baslik) }).ToArray();
        HaberBulteni Kopya() => bulten with { Dunya = bulten.Dunya with { Haberler = [.. liste] } };
        using var sure = CancellationTokenSource.CreateLinkedTokenSource(token);
        sure.CancelAfter(TimeSpan.FromSeconds(35));
        var ilk = true;
        foreach (var grup in Enumerable.Range(0,liste.Length).Where(i => liste[i].Turkce == null).Chunk(12))
        {
            try
            {
                var satirlar = grup.Select(i => liste[i].Baslik.ReplaceLineEndings(" ")).ToArray();
                var metin = string.Join("\n", satirlar);
                using var cevap = await http.GetAsync(Adres + Uri.EscapeDataString(metin), sure.Token);
                if (!cevap.IsSuccessStatusCode) break;
                using var veri = JsonDocument.Parse(await cevap.Content.ReadAsStringAsync(sure.Token));
                var parcalar = veri.RootElement[0].EnumerateArray().ToArray();
                var sonuc = string.Concat(parcalar.Select(p => p[0].GetString())).Trim().Split('\n');
                // Eksik veya birleşmiş satırlar başlıkları kaydırmasın.
                if (sonuc.Length == grup.Length)
                    for (var j = 0; j < grup.Length; j++)
                    {
                        var i = grup[j];
                        if (!string.IsNullOrWhiteSpace(sonuc[j]) && sonuc[j].Trim() != satirlar[j])
                            liste[i] = liste[i] with { Turkce = sonuc[j].Trim() };
                    }
            }
            catch (Exception e) when (!token.IsCancellationRequested &&
                e is HttpRequestException or JsonException or InvalidOperationException or
                    IndexOutOfRangeException or OperationCanceledException or IOException)
            {
                break;
            }
            if (ilk) ilkSayfa(Kopya());
            ilk = false;
        }
        return Kopya();
    }
}
