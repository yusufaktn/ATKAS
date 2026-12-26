using Business.Abstract;
using Business.Concrete;
using Business.Validation;
using Data.Abstract;
using Dto;
using Entity;
using Microsoft.Extensions.Logging.Abstractions;
using Xunit;

namespace Business.Tests;

public class KayitTestleri
{
    private sealed class Deneme : IFirebaseHesapService, IKullaniciRepository
    {
        public Kullanici? Kayit;
        public bool Hata;
        public int HesapSayisi;
        public Task<(string Uid, string IdToken)> Olustur(string eposta, string sifre)
        {
            HesapSayisi++;
            return Task.FromResult(("uid","token"));
        }
        public Task Sil(string idToken) { HesapSayisi--; return Task.CompletedTask; }
        public Task<Kullanici?> EpostaIleOku(string? eposta) =>
            Task.FromResult(!Hata && Kayit?.Eposta == eposta ? Kayit : null);
        public ValueTask<Kullanici?> Bul(string id) => ValueTask.FromResult(Kayit);
        public void Ekle(Kullanici kullanici) => Kayit = kullanici;
        public Task Kaydet() => Hata ? throw new IOException() : Task.CompletedTask;
        public Task<Kullanici?> UidIleBul(string uid) => throw new NotSupportedException();
        public Task<Kullanici?> BaglanmamisHesabiBul(string eposta) => throw new NotSupportedException();
        public Task<bool> UidBaskaHesabaBagliMi(string uid,string eposta) => throw new NotSupportedException();
        public Task<List<Kullanici>> Listele() => throw new NotSupportedException();
    }

    private static KullaniciManager Servis(Deneme veri) =>
        new(veri,veri,NullLogger<KullaniciManager>.Instance,"admin@atkas.invalid");
    private static KayitIstegi Istek(string meslek, string mail="test@atkas.invalid") => new()
    {
        AdSoyad="Test Üretici", Eposta=mail, FirmaAdi=" Örnek Çiftliği ", Telefon="05000000000",
        Meslek=meslek, Sifre="Test-123456"
    };

    [Fact]
    public async Task Muhendis_secimi_onay_gerektirir()
    {
        var veri = new Deneme();
        var servis = Servis(veri);
        await servis.Kaydol(Istek("ziraat_muhendisi"));
        Assert.Equal("ciftci",veri.Kayit!.Rol);
        Assert.True(veri.Kayit.MuhendisTalebi);
        var profil = await servis.Rol(veri.Kayit.Id,new RolIstegi("ziraat_muhendisi"));
        Assert.False(profil.MuhendisTalebi);
        Assert.Equal("ziraat_muhendisi",profil.Rol);
        Assert.Equal("Örnek Çiftliği",profil.FirmaAdi);
        Assert.Equal("05000000000",profil.Telefon);
    }

    [Fact]
    public async Task Kayit_yonetici_olamaz_ve_mevcut_hesabi_degistiremez()
    {
        var veri = new Deneme();
        var servis = Servis(veri);
        await Assert.ThrowsAsync<IsKuraliException>(()=>servis.Kaydol(Istek("admin")));
        await Assert.ThrowsAsync<IsKuraliException>(()=>servis.Kaydol(Istek("ciftci","ADMIN@atkas.invalid")));
        await servis.Kaydol(Istek("ciftci"));
        await Assert.ThrowsAsync<IsKuraliException>(()=>servis.Kaydol(Istek("ziraat_muhendisi")));
        Assert.False(veri.Kayit!.MuhendisTalebi);
        Assert.Equal(1,veri.HesapSayisi);
    }

    [Fact]
    public async Task Profil_kaydedilemezse_firebase_kaydi_geri_alinir()
    {
        var veri = new Deneme { Hata=true };
        await Assert.ThrowsAsync<IOException>(()=>Servis(veri).Kaydol(Istek("ciftci")));
        Assert.Equal(0,veri.HesapSayisi);
    }
}
