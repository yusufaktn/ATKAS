using Business.Validation;
using Data.Abstract;
using Business.Abstract;
using Dto;

namespace Business.Concrete;

public sealed class AnalizManager(IUrunKriteriRepository kriterRepository, IklimServisi iklim) : IAnalizService
{
    public Task<TahminSonucu> Tahmin(double? lat, double? lng, CancellationToken iptal)
    {
        if (!(lat is >= -90 and <= 90 && lng is >= -180 and <= 180))
            throw new IsKuraliException(IsKuraliHatasi.GecersizIstek, "Tahmin konumu geçersiz.");
        return iklim.Tahmin(lat.Value, lng.Value, iptal);
    }

    public async Task<Iklim> IklimGetir(double? lat, double? lng) =>
        lat is >= -90 and <= 90 && lng is >= -180 and <= 180
            ? await iklim.Getir(lat.Value, lng.Value) : IklimServisi.Varsayilan;

    public async Task<AnalizSonucu> Degerlendir(AnalizIstegi istek)
    {
        var hata = TarimDogrulama.Toprak(istek.Toprak);
        if (hata is not null) throw new IsKuraliException(IsKuraliHatasi.GecersizIstek, hata);
        var veri = istek.Iklim ?? await iklim.Getir(istek.Parsel.MerkezEnlem, istek.Parsel.MerkezBoylam);
        var kriterler = await kriterRepository.Listele();
        return Uygunluk.Hesapla(istek.Toprak, veri,
            kriterler.Where(k => Uygunluk.AraziyeUyar(istek.Toprak, k)));
    }
}
