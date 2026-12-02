using Business.Mapping;
using Business.Validation;
using Data.Abstract;
using Entity;
using Business.Abstract;
using Dto;

namespace Business.Concrete;

public sealed class ZiraatManager(IParselRepository parselRepository, IKullaniciRepository kullaniciRepository) : IZiraatService
{
    public async Task<IEnumerable<ParselDto>> Listele() =>
        (await parselRepository.TumunuListele()).Select(ParselEsleme.Olustur);

    public async Task<ParselDto> Incele(IncelemeIstegi istek, string eposta, string? adSoyad)
    {
        if (istek.Durum is not ("Beklemede" or "Onaylandi" or "TahlilTekrari"))
            throw new IsKuraliException(IsKuraliHatasi.GecersizIstek, "Geçersiz inceleme durumu.");
        var p = await parselRepository.DetayBul(istek.ParselId);
        if (p is null) throw new IsKuraliException(IsKuraliHatasi.Bulunamadi);
        var profil = await kullaniciRepository.EpostaIleOku(eposta);
        var inceleme = p.MuhendisIncelemesi ??= new MuhendisIncelemesi { ParselId = p.Id };
        inceleme.MuhendisAdSoyad = profil?.AdSoyad ?? adSoyad ?? eposta;
        inceleme.MuhendisEposta = eposta;
        inceleme.Durum = istek.Durum;
        inceleme.OncelikliUrun = istek.OncelikliUrun?.Trim();
        inceleme.GorusNotu = istek.GorusNotu.Trim();
        inceleme.GuncellemeTarihi = DateOnly.FromDateTime(DateTime.UtcNow);
        await parselRepository.Kaydet();
        return ParselEsleme.Olustur(p);
    }
}
