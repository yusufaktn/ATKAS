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
        services.AddScoped<IParselRepository, EfParselRepository>();
        services.AddScoped<IKullaniciRepository, EfKullaniciRepository>();
        services.AddScoped<IUrunKriteriRepository, EfUrunKriteriRepository>();

        services.AddSingleton<Func<double, double, string>>(BaslangicVerisi.EnYakinBolge);
        services.AddScoped<IParselService, ParselManager>();
        services.AddScoped<IZiraatService, ZiraatManager>();
        services.AddScoped<IAnalizService, AnalizManager>();
        services.AddScoped<IUrunKriteriService, UrunKriteriManager>();
        services.AddScoped<IKullaniciService>(sp =>
            new KullaniciManager(sp.GetRequiredService<IKullaniciRepository>(), config["Auth:AdminEmail"]));
        services.AddHttpClient<IklimServisi>(c => c.Timeout = TimeSpan.FromSeconds(5.5));
        return services;
    }
}
