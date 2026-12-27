using System.Text.Json;
using Dto;

namespace Business;

public static class HavaTahmini
{
    public static string[] Uyarilar(double enDusuk, double enYuksek, double yagis, double hamle,
        int nemliSaat, int kod)
    {
        List<string> sonuc = [];
        if (enDusuk <= 2) sonuc.Add("Don riski");
        if (enYuksek >= 35) sonuc.Add("Yüksek sıcaklık");
        if (hamle >= 50) sonuc.Add("Kuvvetli rüzgâr");
        if (yagis >= 25) sonuc.Add("Yoğun yağış");
        if (nemliSaat >= 8 && yagis > 0) sonuc.Add("Yağış ve uzun süre yüksek nem");
        if (kod is 96 or 99) sonuc.Add("Dolu riski");
        else if (kod >= 95) sonuc.Add("Gök gürültülü sağanak");
        return sonuc.ToArray();
    }

    public static TahminSonucu Coz(string json, DateOnly bugun)
    {
        try
        {
            using var belge = JsonDocument.Parse(json);
            var gun = belge.RootElement.GetProperty("daily");
            var saat = belge.RootElement.GetProperty("hourly");
            var tarihler = gun.GetProperty("time");
            if (tarihler.GetArrayLength() != 7) return new("Eksik", []);
            List<TahminGunu> sonuc = [];
            for (var i = 0; i < 7; i++)
            {
                var tarih = tarihler[i].GetDateTime();
                var tarihGun = DateOnly.FromDateTime(tarih);
                if (i == 0 && tarihGun < bugun) return new("Eski", []);
                if (tarihGun != bugun.AddDays(i)) return new("Eksik", []);
                var dusuk = gun.GetProperty("temperature_2m_min")[i].GetDouble();
                var yuksek = gun.GetProperty("temperature_2m_max")[i].GetDouble();
                var yagis = gun.GetProperty("precipitation_sum")[i].GetDouble();
                var hamle = gun.GetProperty("wind_gusts_10m_max")[i].GetDouble();
                var et = gun.GetProperty("et0_fao_evapotranspiration")[i].GetDouble();
                var kod = gun.GetProperty("weather_code")[i].GetInt32();
                if (dusuk > yuksek || yagis < 0 || et < 0 || hamle < 0 || kod is < 0 or > 99 ||
                    !double.IsFinite(dusuk + yuksek + yagis + et + hamle)) return new("Eksik", []);
                var nemliSaat = 0;
                for (var h = 0; h < 24; h++)
                {
                    var j = i * 24 + h;
                    if (saat.GetProperty("time")[j].GetDateTime() != tarih.AddHours(h)) return new("Eksik", []);
                    var nem = saat.GetProperty("relative_humidity_2m")[j].GetDouble();
                    var saatKodu = saat.GetProperty("weather_code")[j].GetInt32();
                    if (nem is < 0 or > 100 || saatKodu is < 0 or > 99) return new("Eksik", []);
                    if (nem >= 90) nemliSaat++;
                    if (saatKodu is 96 or 99 || kod < 95 && saatKodu >= 95) kod = saatKodu;
                }
                sonuc.Add(new(tarihGun, dusuk, yuksek, yagis, hamle, et,
                    Uyarilar(dusuk, yuksek, yagis, hamle, nemliSaat, kod)));
            }
            return new("Guncel", sonuc.ToArray());
        }
        catch (Exception ex) when (ex is InvalidOperationException or KeyNotFoundException or
            IndexOutOfRangeException or FormatException or JsonException)
        {
            return new("Eksik", []);
        }
    }
}
