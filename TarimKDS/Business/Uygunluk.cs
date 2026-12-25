using Dto;
using Entity;

namespace Business;

public static class Uygunluk
{
    // Puan, sulama veya arazi kullanımına aykırı bir ürünü yeniden listeye sokmamalı.
    public static bool AraziyeUyar(Toprak t, UrunKriteri k)
    {
        if (t.AraziKullanimi == "diger") return false;
        var agac = k.Kategori is "Meyve Bahçesi" or "Bağ" ||
            k.UrunAdi is "Şeftali" or "Kiraz" or "Üzüm" or "Nektarin" or "Elma" or "Erik" or "Ayva" or "Ceviz" or "Zeytin" or "Trabzon hurması";
        if (t.Sulanabilir != true && (agac || k.UrunAdi is "Domates" or "Biber" or "Fasulye" or "Karpuz" or "Kavun" or "Mısır (silajlık)"))
            return false;
        if (t.AraziKullanimi is "tarla" or "nadas") return !agac;
        if (t.AraziKullanimi == "bahce") return agac;
        var son = (string.IsNullOrWhiteSpace(t.EkiliUrun) ? t.OncekiUrun : t.EkiliUrun)?.Trim();
        if (agac && son?.ToLower(System.Globalization.CultureInfo.GetCultureInfo("tr-TR")) is "buğday" or "arpa")
            return false;
        return true;
    }

    private const string Uyari = "Toprak tahlil bilgileri eksik olduğu için kesin ürün önerisi üretilmemektedir. Sadece bölgesel iklim koşulları verilir; kesin sonuç için laboratuvar analizi önerilir.";

    public static AnalizSonucu Hesapla(Toprak toprak, Iklim iklim, IEnumerable<UrunKriteri> kriterler)
    {
        var eksik = toprak.TahlilYok || (toprak.PhDegeri is null &&
            toprak.OrganikMaddeYuzdesi is null && string.IsNullOrWhiteSpace(toprak.ToprakTeksturu));
        var sonuclar = kriterler.Select(k => Hesapla(k, toprak, iklim, eksik));
        if (!eksik)
            sonuclar = sonuclar.OrderByDescending(s => s.TasfiyeDurumu == "Yuksek" ? 3 :
                s.TasfiyeDurumu == "Orta" ? 2 : 1).ThenByDescending(s => s.IleSkoru);
        return new(iklim, sonuclar.ToArray(), eksik, eksik ? Uyari : null);
    }

    private static UrunSonucu Hesapla(UrunKriteri k, Toprak t, Iklim i, bool eksik)
    {
        var sicak = Aralikta(i.YillikOrtalamaSicaklik, k.MinIdealSicaklik, k.MaxIdealSicaklik);
        var azYagis = i.YillikToplamYagisMm < k.MinYagisMm;
        var nedenler = new List<string>
        {
            sicak ? "✓ Yıllık ortalama sıcaklık uygun aralıkta." : "! Yıllık ortalama sıcaklık ideal aralığın dışında."
        };
        if (azYagis) nedenler.Add("! Yıllık yağış düşük. Yaz döneminde düzenli sulama gerekir.");
        if (eksik)
        {
            if (!azYagis) nedenler.Add("✓ Yıllık yağış ürünün temel su ihtiyacını destekler.");
            nedenler.Add($"! Kesin karar için pH ({k.MinIdealPh:F1}–{k.MaxIdealPh:F1}) ve toprak yapısı tahlili gerekir.");
            return new(k.UrunAdi, k.Kategori, "EksikVeri", 0, nedenler, Uyari);
        }

        var don = i.DonRiski == "Yüksek" && k.DonHassasiyeti == "Yüksek";
        var puan = (sicak ? 13 : 6) + (azYagis ? 4 : i.YillikToplamYagisMm > k.MaxYagisMm ? 5 : 7)
            + (don ? 1 : 5);
        if (don) nedenler.Add("! Don riski yüksek. Fide dikimi geç ilkbahara bırakılmalıdır.");
        var toplam = 25;
        var kritik = false;

        if (t.PhDegeri is double ph)
        {
            toplam += 35;
            var ideal = Aralikta(ph, k.MinIdealPh, k.MaxIdealPh);
            kritik = !Aralikta(ph, k.MinToleransPh, k.MaxToleransPh) && !ideal;
            puan += ideal ? 35 : kritik ? 5 : 21;
            nedenler.Add(ideal ? $"✓ pH ({ph:F1}) ideal aralıkta." :
                kritik ? $"✕ pH ({ph:F1}) tolerans aralığı dışında." : $"! pH ({ph:F1}) kabul edilebilir aralıkta.");
        }
        else nedenler.Add("! Toprak pH bilgisi girilmedi.");

        if (t.ToprakTeksturu?.Trim() is { Length: > 0 } cins)
        {
            toplam += 25;
            var ideal = k.IdealTopraklar.Contains(cins);
            var uygun = k.UygunTopraklar.Contains(cins);
            puan += ideal ? 25 : uygun ? 17 : 6;
            kritik |= !ideal && !uygun && cins == "Killi" && k.UrunAdi is "Kiraz" or "Şeftali";
            nedenler.Add(ideal ? $"✓ {cins} toprak ideal." : uygun ?
                $"! {cins} toprak orta düzeyde uyumlu." : $"✕ {cins} toprak bu ürün için zorlayıcı.");
        }
        else nedenler.Add("! Toprak cinsi seçilmedi.");

        if (t.OrganikMaddeYuzdesi is double om)
        {
            toplam += 15;
            puan += om >= k.IdealOrganikMadde ? 15 : om >= k.MinOrganikMadde ? 10 : 4;
            nedenler.Add(om >= k.IdealOrganikMadde ? $"✓ Organik madde (%{om:F1}) yeterli." :
                $"! Organik madde (%{om:F1}) için kompost veya yanmış ahır gübresi düşünülebilir.");
        }
        else nedenler.Add("! Organik madde yüzdesi girilmedi.");

        var skor = (int)Math.Floor((double)puan / toplam * 100 + 0.5);
        return new(k.UrunAdi, k.Kategori, skor >= 76 && !kritik ? "Yuksek" : skor >= 50 ? "Orta" : "Düşük",
            skor, nedenler);
    }

    private static bool Aralikta(double x, double min, double max) => x >= min && x <= max;
}
