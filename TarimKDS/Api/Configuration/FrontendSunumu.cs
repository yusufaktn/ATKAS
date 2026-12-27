using Microsoft.Extensions.FileProviders;

namespace Api.Configuration;

internal static class FrontendSunumu
{
    public static void FrontendiSun(this WebApplication app)
    {
        var dist = Path.GetFullPath(Path.Combine(app.Environment.ContentRootPath, "../../TarimKDS-Frontend/dist"));
        if (!Directory.Exists(dist)) dist = Path.Combine(AppContext.BaseDirectory, "wwwroot");
        if (Directory.Exists(dist))
        {
            var dosyalar = new PhysicalFileProvider(dist);
            app.UseStaticFiles(new StaticFileOptions { FileProvider = dosyalar });
            app.MapFallback(async (HttpContext http) =>
            {
                if (http.Request.Path.StartsWithSegments("/api") || !File.Exists(Path.Combine(dist, "index.html")))
                {
                    http.Response.StatusCode = 404;
                    return;
                }
                http.Response.ContentType = "text/html; charset=utf-8";
                await http.Response.SendFileAsync(Path.Combine(dist, "index.html"));
            });
        }
    }
}
