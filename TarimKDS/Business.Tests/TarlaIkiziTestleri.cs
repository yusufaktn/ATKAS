using Business.Abstract;
using Business.Concrete;
using Business.Validation;
using Data.Abstract;
using Dto;
using Entity;
using Xunit;

namespace Business.Tests;

public class TarlaIkiziTestleri
{
    private const string Sahip = "a@example.test";
    private readonly ParselManager servis = new(new Depo(), (_, _) => "Umurbey", new Sinir());
    private static readonly Toprak Ekili = new(null, null, null, true, Sulanabilir: false, EkiliUrun: "Buğday",
        EkiliYil: 2024, UretimAmaci: "ekili", EkimTarihi: new DateOnly(2024, 11, 15), BeklenenVerim: 450,
        BitkiSagligi: "iyi", HastalikRiski: "orta", GozlemTarihi: new DateOnly(2024, 12, 15));

    private static ParselDto Istek(Toprak t) => new(1, "Deneme", "Umurbey", 40, 26, "[]", 25, t);

    [Fact]
    public async Task KayitGeriOkunurVeBaskaHesapDegistiremez()
    {
        await servis.Kaydet(Istek(Ekili), Sahip, false);
        var plan = new Toprak(null, null, null, true, UretimAmaci: "oneri", EkimDonemi: "2027-01");
        var hata = await Assert.ThrowsAsync<IsKuraliException>(() =>
            servis.Kaydet(Istek(plan), "b@example.test", false));
        Assert.Equal(IsKuraliHatasi.Yetkisiz, hata.Hata);
        Assert.Equal(Ekili, (await servis.Listele(Sahip)).Single().Toprak);
        Assert.Equal(plan, (await servis.Kaydet(Istek(plan), Sahip, false)).Toprak);
    }

    [Fact]
    public async Task TutarsizKayitlarReddedilir()
    {
        foreach (var t in new[] {
            Ekili with { EkimTarihi = null }, Ekili with { EkiliUrun = " " },
            Ekili with { EkimTarihi = DateOnly.MaxValue, EkiliYil = null },
            Ekili with { GozlemTarihi = new DateOnly(2024, 4, 1) },
            Ekili with { UretimAmaci = "oneri" }, Ekili with { BeklenenVerim = -5 },
            Ekili with { HastalikRiski = "?" }, Ekili with { EkiliYil = 2023 }
        })
        {
            var hata = await Assert.ThrowsAsync<IsKuraliException>(() => servis.Kaydet(Istek(t), Sahip, false));
            Assert.Equal(IsKuraliHatasi.GecersizIstek, hata.Hata);
        }
    }

    [Fact]
    public async Task TakvimSadeceSahibineAitVeEskiSurumKaydiEzemez()
    {
        var istek = new UretimTakvimiDto(0, [new("el-1", new(2025, 5, 9), "bitti", "Kontrol")]);
        var yeni = await servis.TakvimKaydet(1, istek, Sahip);
        Assert.Equal(1, yeni.Surum);
        Assert.Equal(istek.Islemler, (await servis.Kaydet(Istek(Ekili), Sahip, false)).Takvim!.Islemler);
        Assert.Null((await servis.Listele("b@example.test")).Single().Takvim);
        Assert.Equal(IsKuraliHatasi.Yetkisiz, (await Assert.ThrowsAsync<IsKuraliException>(() =>
            servis.TakvimKaydet(1, yeni, "b@example.test"))).Hata);
        Assert.Equal(IsKuraliHatasi.Cakisma, (await Assert.ThrowsAsync<IsKuraliException>(() =>
            servis.TakvimKaydet(1, istek, Sahip))).Hata);
        foreach (var hatali in new[] { yeni with { HatirlatmaGun = -1 },
            yeni with { Islemler = [..yeni.Islemler, ..yeni.Islemler] },
            yeni with { Islemler = [yeni.Islemler[0] with { Tarih = DateOnly.MaxValue }] } })
            Assert.Equal(IsKuraliHatasi.GecersizIstek, (await Assert.ThrowsAsync<IsKuraliException>(() =>
                servis.TakvimKaydet(1, hatali, Sahip))).Hata);
    }

    private sealed class Sinir : ISinirServisi
    {
        public SinirSonucu Dogrula(string? poligon) => new("Iceride");
    }

    private sealed class Depo : IParselRepository
    {
        private readonly Parsel parsel = new() { Id = 1, SahipEposta = Sahip };
        public Task<Parsel?> DetayBul(int id) => Task.FromResult<Parsel?>(parsel);
        public Task<List<Parsel>> GorunurListe(string? eposta) => Task.FromResult<List<Parsel>>([parsel]);
        public Task Kaydet() => Task.CompletedTask;
        public Task<List<Parsel>> TumunuListele() => throw new NotSupportedException();
        public ValueTask<Parsel?> Bul(int id) => throw new NotSupportedException();
        public void Ekle(Parsel p) => throw new NotSupportedException();
        public Task<bool> DefterKaydiVar(int id) => throw new NotSupportedException();
        public void Sil(Parsel p) => throw new NotSupportedException();
    }
}
