using Business.Validation;
using Data.Abstract;
using Entity;
using Business.Abstract;
using Dto;
using Microsoft.Extensions.Logging;

namespace Business.Concrete;

public sealed class KullaniciManager(
    IKullaniciRepository kullaniciRepository,
    IFirebaseHesapService firebaseHesapServisi,
    ILogger<KullaniciManager> logger,
    string? adminEposta) : IKullaniciService
{
    public async Task<KullaniciDto> Oturum(string uid, string eposta, string? adSoyad, string? fotoUrl)
    {
        var kullanici = await kullaniciRepository.UidIleBul(uid)
            ?? await kullaniciRepository.BaglanmamisHesabiBul(eposta);
        if (kullanici == null)
        {
            kullanici = new Kullanici { Eposta = eposta, AdSoyad = adSoyad ?? eposta };
            kullaniciRepository.Ekle(kullanici);
        }
        if (!kullanici.Aktif) throw new IsKuraliException(IsKuraliHatasi.Yetkisiz);
        kullanici.FirebaseUid = uid;
        kullanici.FotoUrl = fotoUrl;
        kullanici.SonGirisTarihi = DateOnly.FromDateTime(DateTime.UtcNow);
        if (AnaYonetici(eposta)) kullanici.Rol = "admin";
        try
        {
            await kullaniciRepository.Kaydet();
            return Olustur(kullanici);
        }
        catch (KullaniciKayitCakismasiException)
        {
            var mevcut = await kullaniciRepository.EpostaIleOku(eposta);
            if (mevcut is { Aktif: true } && mevcut.FirebaseUid == uid) return Olustur(mevcut);
            throw;
        }
    }

    public async Task Kaydol(KayitIstegi istek)
    {
        if (istek.Meslek is not ("ciftci" or "ziraat_muhendisi") ||
            istek.AdSoyad.Trim().Length < 2 || istek.FirmaAdi.Trim().Length < 2)
            throw new IsKuraliException(IsKuraliHatasi.GecersizIstek, "Firma adı, ad soyad ve meslek seçimini kontrol edin.");

        var eposta = istek.Eposta.Trim().ToLowerInvariant();
        if (AnaYonetici(eposta) || await kullaniciRepository.EpostaIleOku(eposta) != null)
            throw new IsKuraliException(IsKuraliHatasi.Cakisma, "Bu e-posta ile kayıt oluşturulamadı. Giriş yapmayı deneyin.");

        var hesap = await firebaseHesapServisi.Olustur(eposta, istek.Sifre);
        try
        {
            kullaniciRepository.Ekle(new Kullanici
            {
                FirebaseUid = hesap.Uid, Eposta = eposta, AdSoyad = istek.AdSoyad.Trim(),
                FirmaAdi = istek.FirmaAdi.Trim(), Telefon = istek.Telefon,
                Rol = "ciftci", MuhendisTalebi = istek.Meslek == "ziraat_muhendisi"
            });
            await kullaniciRepository.Kaydet();
        }
        catch
        {
            await FirebaseKaydiniGeriAl(eposta, hesap.Uid, hesap.IdToken);
            throw;
        }
    }

    public async Task<KullaniciDto> Ekle(KullaniciIstegi istek)
    {
        if (!GecerliRol(istek.Rol) || istek.AdSoyad.Trim().Length < 2)
            throw new IsKuraliException(IsKuraliHatasi.GecersizIstek, "Geçerli ad soyad ve rol seçiniz.");
        var eposta = istek.Eposta.Trim().ToLowerInvariant();
        var eskiProfil = await kullaniciRepository.BaglanmamisHesabiBul(eposta);
        if (eskiProfil is { Aktif: false })
            throw new IsKuraliException(IsKuraliHatasi.Cakisma, "Şifreli hesap açmak için önce kullanıcıyı etkinleştirin.");
        if (eskiProfil is null && await kullaniciRepository.EpostaIleOku(eposta) is not null)
            throw new IsKuraliException(IsKuraliHatasi.Cakisma, "Bu e-posta ATKAS’ta zaten kayıtlı.");

        var hesap = await firebaseHesapServisi.Olustur(eposta, istek.Sifre);
        var k = eskiProfil ?? new Kullanici
        {
            AdSoyad = istek.AdSoyad.Trim(),
            Eposta = eposta,
            Rol = istek.Rol
        };
        k.FirebaseUid = hesap.Uid;
        if (AnaYonetici(k.Eposta)) k.Rol = "admin";
        if (eskiProfil is null) kullaniciRepository.Ekle(k);
        try
        {
            await kullaniciRepository.Kaydet();
            return Olustur(k);
        }
        catch
        {
            await FirebaseKaydiniGeriAl(eposta, hesap.Uid, hesap.IdToken);
            throw;
        }
    }

    public async Task<KullaniciDto> Rol(string id, RolIstegi istek)
    {
        var k = await kullaniciRepository.Bul(id);
        if (k is null) throw new IsKuraliException(IsKuraliHatasi.Bulunamadi);
        if (!GecerliRol(istek.Rol) || (AnaYonetici(k.Eposta) && istek.Rol != "admin"))
            throw new IsKuraliException(IsKuraliHatasi.GecersizIstek, "Geçersiz rol seçimi.");
        k.Rol = istek.Rol;
        k.MuhendisTalebi = false;
        await kullaniciRepository.Kaydet();
        return Olustur(k);
    }

    public async Task<KullaniciDto> Durum(string id, DurumIstegi istek)
    {
        var k = await kullaniciRepository.Bul(id);
        if (k is null) throw new IsKuraliException(IsKuraliHatasi.Bulunamadi);
        if (AnaYonetici(k.Eposta) && istek.Aktif == false)
            throw new IsKuraliException(IsKuraliHatasi.GecersizIstek, "Ana yönetici hesabı pasif yapılamaz.");
        k.Aktif = istek.Aktif!.Value;
        await kullaniciRepository.Kaydet();
        return Olustur(k);
    }

    public async Task<IEnumerable<KullaniciDto>> Listele() =>
        (await kullaniciRepository.Listele()).Select(Olustur);

    private async Task FirebaseKaydiniGeriAl(string eposta, string uid, string idToken)
    {
        try
        {
            var profil = await kullaniciRepository.EpostaIleOku(eposta);
            if (profil?.FirebaseUid != uid) await firebaseHesapServisi.Sil(idToken);
        }
        catch
        {
            logger.LogWarning("Başarısız ATKAS kaydından sonra Firebase hesabı geri alınamadı.");
        }
    }

    private bool AnaYonetici(string eposta) => string.Equals(eposta, adminEposta, StringComparison.OrdinalIgnoreCase);
    private static bool GecerliRol(string rol) => rol is "ciftci" or "ziraat_muhendisi" or "admin";

    private static KullaniciDto Olustur(Kullanici k) =>
        new(k.Id, k.FirebaseUid, k.AdSoyad, k.Eposta, k.FotoUrl, k.Rol, k.Aktif, k.SonGirisTarihi,
            k.FirmaAdi, k.Telefon, k.MuhendisTalebi);
}
