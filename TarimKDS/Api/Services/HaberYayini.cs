using Business;
using Dto;

namespace Api.Services;

public class HaberYayini(IServiceScopeFactory kapsam, ILogger<HaberYayini> log) : BackgroundService
{
    public volatile HaberBulteni? Son;

    protected override async Task ExecuteAsync(CancellationToken token)
    {
        using var saat = new PeriodicTimer(TimeSpan.FromMinutes(1));
        do
        {
            try
            {
                using var tur = kapsam.CreateScope();
                var servis = tur.ServiceProvider.GetRequiredService<HaberServisi>();
                var ceviri = tur.ServiceProvider.GetRequiredService<HaberCevirisi>();
                var gelen = await servis.Yenile(Son, DateTimeOffset.UtcNow, token);
                Son = await ceviri.Cevir(gelen, Son, ilk => Son = ilk, token);
            }
            catch (Exception hata) when (!token.IsCancellationRequested)
            {
                log.LogWarning(hata, "Haberler yenilenemedi.");
            }
        } while (await saat.WaitForNextTickAsync(token));
    }
}
