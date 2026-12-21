using Business.Validation;
using Data.Abstract;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Api.Middleware;

internal sealed class ApiHataMiddleware(RequestDelegate sonraki, ILogger<ApiHataMiddleware> logger)
{
    public async Task InvokeAsync(HttpContext http)
    {
        try
        {
            await sonraki(http);
        }
        catch (OperationCanceledException) when (http.RequestAborted.IsCancellationRequested)
        {
            // İstemci bağlantıyı kapattı.
        }
        catch (IsKuraliException e) when (!http.Response.HasStarted)
        {
            switch (e.Hata)
            {
                case IsKuraliHatasi.GecersizIstek:
                    await Yanitla(http, 400, e.Message);
                    break;
                case IsKuraliHatasi.Bulunamadi:
                    http.Response.StatusCode = 404;
                    break;
                case IsKuraliHatasi.Yetkisiz:
                    http.Response.StatusCode = 403;
                    break;
                case IsKuraliHatasi.Cakisma:
                    await Yanitla(http, 409, e.Message);
                    break;
                case IsKuraliHatasi.HizmetKullanilamiyor:
                    await Yanitla(http, 503, e.Message);
                    break;
            }
        }
        catch (KullaniciKayitCakismasiException e) when (!http.Response.HasStarted)
        {
            await Yanitla(http, 409, e.Message);
        }
        catch (DbUpdateConcurrencyException) when (!http.Response.HasStarted)
        {
            await Yanitla(http, 409, "Kayıt değişmiş veya silinmiş. Sayfayı yenileyip tekrar deneyiniz.");
        }
        catch (DbUpdateException e) when (!http.Response.HasStarted &&
                                         e.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
        {
            await Yanitla(http, 409, "Bu bilgilerle bir kayıt zaten var.");
        }
        catch (Exception e) when (!http.Response.HasStarted)
        {
            logger.LogError(e, "API isteği başarısız. İzleme numarası: {TraceId}", http.TraceIdentifier);
            await Yanitla(http, 500, "İşlem tamamlanamadı.");
        }
    }

    private static Task Yanitla(HttpContext http, int kod, string hata)
    {
        http.Response.Clear();
        http.Response.StatusCode = kod;
        return http.Response.WriteAsJsonAsync(new { hata });
    }
}
