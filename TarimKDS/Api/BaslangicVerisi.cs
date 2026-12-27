using Business.Mapping;
using Dto;
using System.Text.Json;
using Data;
using Entity;
using Microsoft.EntityFrameworkCore;

static class BaslangicVerisi
{
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);
    private static readonly OrnekVeri Ornek = JsonSerializer.Deserialize<OrnekVeri>(
        File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "ornek-veri.json")), Json)!;

    public static string EnYakinBolge(double lat, double lng) => Ornek.Bolgeler
        .MinBy(b => Math.Pow(b.Enlem - lat, 2) + Math.Pow((b.Boylam - lng) * Math.Cos(lat * Math.PI / 180), 2))!.Ad;

    public static async Task Yukle(TarimDb db, string komut, string? dizin)
    {
        var import = komut == "import";
        if (import && (dizin is null || !Directory.Exists(dizin)))
            throw new ArgumentException("Kullanım: import <.data klasörü>");

        var parseller = import ? Oku<ParselDto>(dizin!, "parseller.json") : Ornek.Parseller;
        var kriterler = import ? Oku<KriterDto>(dizin!, "urun-kriterleri.json") : Ornek.Kriterler;
        var kullanicilar = import ? Oku<Kullanici>(dizin!, "kullanicilar.json") : [];
        await using var islem = await db.Database.BeginTransactionAsync();
        await db.Database.ExecuteSqlRawAsync("""LOCK TABLE "Parseller", "Kriterler", "Kullanicilar" IN SHARE ROW EXCLUSIVE MODE""");

        foreach (var dto in parseller.DistinctBy(p => p.Id))
        {
            if (dto.Id is not > 0 || await db.Parseller.AnyAsync(p => p.Id == dto.Id)) continue;
            var p = new Parsel
            {
                Id = dto.Id.Value, OrnekMi = dto.OrnekMi,
                SahipEposta = dto.SahipEposta?.Trim().ToLowerInvariant(),
                CreatedDate = dto.KayitTarihi?.ToDateTime(TimeOnly.MinValue, DateTimeKind.Utc) ?? DateTime.UtcNow,
                MuhendisIncelemesi = ParselEsleme.IncelemeOlustur(dto.MuhendisIncelemesi)
            };
            var koyMahalle = string.IsNullOrWhiteSpace(dto.KoyMahalle)
                ? EnYakinBolge(dto.MerkezEnlem, dto.MerkezBoylam)
                : dto.KoyMahalle.Trim();
            ParselEsleme.Uygula(dto, p, koyMahalle);
            db.Parseller.Add(p);
        }

        foreach (var dto in kriterler.DistinctBy(k => k.UrunAdi))
        {
            if (await db.Kriterler.AnyAsync(k => k.UrunAdi == dto.UrunAdi)) continue;
            var k = new UrunKriteri();
            KriterEsleme.Uygula(dto, k);
            db.Kriterler.Add(k);
        }

        var mevcut = await db.Kullanicilar.ToListAsync();
        foreach (var k in kullanicilar)
        {
            k.Eposta = k.Eposta.Trim().ToLowerInvariant();
            if (string.IsNullOrWhiteSpace(k.Eposta) || mevcut.Any(x => x.Id == k.Id || x.Eposta == k.Eposta ||
                (k.FirebaseUid != null && x.FirebaseUid == k.FirebaseUid))) continue;
            db.Kullanicilar.Add(k);
            mevcut.Add(k);
        }

        var adet = await db.SaveChangesAsync();
        await db.Database.ExecuteSqlRawAsync("""
            SELECT setval(pg_get_serial_sequence('"Parseller"', 'Id'),
                GREATEST(COALESCE((SELECT MAX("Id") FROM "Parseller"), 1),
                         COALESCE(pg_sequence_last_value(pg_get_serial_sequence('"Parseller"', 'Id')::regclass), 1)));
            """);
        await islem.CommitAsync();
        Console.WriteLine($"{adet} satır eklendi.");
    }

    private static T[] Oku<T>(string dizin, string ad)
    {
        var yol = Path.Combine(dizin, ad);
        return File.Exists(yol) ? JsonSerializer.Deserialize<T[]>(File.ReadAllText(yol), Json) ?? [] : [];
    }

    private record Bolge(string Ad, double Enlem, double Boylam);
    private record OrnekVeri(ParselDto[] Parseller, KriterDto[] Kriterler, Bolge[] Bolgeler);
}
