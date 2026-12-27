using Api.Services;
using Business;
using Business.Abstract;
using Business.Concrete;
using Data.Abstract;
using Data.Concrete;

namespace Api.Configuration;

internal static class KatmanKayitlari
{
    public static IServiceCollection TarimServisleriniEkle(this IServiceCollection services, IConfiguration config)
    {
        services.AddScoped<IDefterRepository, EfDefterRepository>();
        services.AddScoped<IDefterService, DefterManager>();
        services.AddScoped<IParselRepository, EfParselRepository>();
        services.AddScoped<IKullaniciRepository, EfKullaniciRepository>();
        services.AddScoped<IUrunKriteriRepository, EfUrunKriteriRepository>();

        services.AddSingleton<Func<double, double, string>>(BaslangicVerisi.EnYakinBolge);
        services.AddSingleton<ISinirServisi>(sp =>
        {
            var yol = config["Cbs:SinirDosyasi"];
            string? veri = null;
            if (!string.IsNullOrWhiteSpace(yol))
            {
                try { veri = File.ReadAllText(yol); }
                catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or ArgumentException)
                {
                    sp.GetRequiredService<ILogger<SinirServisi>>().LogWarning("CBS katmanı okunamadı.");
                }
            }
            return new SinirServisi(veri);
        });
        services.AddScoped<IUyduService, UyduManager>();
        services.AddScoped<IParselService, ParselManager>();
        services.AddScoped<IZiraatService, ZiraatManager>();
        services.AddScoped<IAnalizService, AnalizManager>();
        services.AddScoped<IUrunKriteriService, UrunKriteriManager>();
        services.AddHttpClient<IFirebaseHesapService, FirebaseHesapService>(c => c.Timeout = TimeSpan.FromSeconds(10))
            .RemoveAllLoggers();
        services.AddScoped<IKullaniciService>(sp =>
            new KullaniciManager(
                sp.GetRequiredService<IKullaniciRepository>(),
                sp.GetRequiredService<IFirebaseHesapService>(),
                sp.GetRequiredService<ILogger<KullaniciManager>>(),
                config["Auth:AdminEmail"]));
        services.AddHttpClient<IklimServisi>(c => c.Timeout = TimeSpan.FromSeconds(5.5));
        services.AddHttpClient<HaberCevirisi>(c =>
        {
            c.Timeout = TimeSpan.FromSeconds(6);
            c.MaxResponseContentBufferSize = 512_000;
        });
        services.AddHttpClient<Business.HaberServisi>(c =>
        {
            c.Timeout = TimeSpan.FromSeconds(12);
            c.MaxResponseContentBufferSize = 2_000_000;
        });
        services.AddSingleton<Api.Services.HaberYayini>();
        services.AddHostedService(sp => sp.GetRequiredService<Api.Services.HaberYayini>());
        return services;
    }
}
