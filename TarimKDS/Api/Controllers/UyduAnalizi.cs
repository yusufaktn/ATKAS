using System.Diagnostics;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

internal static class UyduAnalizi
{
    private static readonly SemaphoreSlim Kapasite = new(2);
    private static ObjectResult Hata(string hata, int kod) => new(new { hata }) { StatusCode = kod };

    internal static async Task<IActionResult> Calistir(UyduController.Sorgu istek, string? poligon, CancellationToken iptal)
    {
        double[][]? noktalar;
        try { noktalar = JsonSerializer.Deserialize<double[][]>(poligon ?? "[]"); }
        catch (JsonException) { noktalar = null; }
        if (noktalar is not { Length: >= 3 and <= 2000 } ||
            noktalar.Any(p => p is not { Length: 2 } || Math.Abs(p[0]) > 90 || Math.Abs(p[1]) > 180))
            return Hata("Geçerli bir tarla sınırı gerekli.", 400);
        var coords = noktalar.Select(p => new[] { p[1], p[0] }).ToList();
        if (!coords[0].SequenceEqual(coords[^1])) coords.Add(coords[0]);
        var alan = 0d;
        for (int i = 1; i < coords.Count; i++)
            alan += (coords[i][0] - coords[i-1][0]) * Math.PI / 180 *
                (Math.Sin(coords[i][1]*Math.PI/180) + Math.Sin(coords[i-1][1]*Math.PI/180));
        if (Math.Abs(alan) * 6371000d * 6371000d / 2 is < 100 or > 5000000)
            return Hata("Uydu analizi için 0,1–5000 dekar arasında bir tarla seçin.", 400);

        if (!await Kapasite.WaitAsync(0, iptal)) return Hata("Uydu servisi meşgul. Tekrar deneyin.", 429);
        try
        {
            using var sure = CancellationTokenSource.CreateLinkedTokenSource(iptal);
            sure.CancelAfter(TimeSpan.FromSeconds(istek.Sensor is "s2" or "s3" ? 165 : 110));
            var python = Environment.GetEnvironmentVariable("ATKAS_PYTHON");
            var bilgi = new ProcessStartInfo(python ?? (OperatingSystem.IsWindows() ? "py" : "python3"))
            {
                UseShellExecute = false, CreateNoWindow = true, RedirectStandardInput = true,
                RedirectStandardOutput = true, RedirectStandardError = true
            };
            if (python == null && OperatingSystem.IsWindows()) bilgi.ArgumentList.Add("-3");
            bilgi.ArgumentList.Add(Path.Combine(AppContext.BaseDirectory, "Scripts", "atkas_uydu.py"));
            using var islem = Process.Start(bilgi)!;
            try
            {
                var cikti = islem.StandardOutput.ReadToEndAsync(sure.Token);
                var hata = islem.StandardError.BaseStream.CopyToAsync(Stream.Null, sure.Token);
                var veri = new { sensor = istek.Sensor, start = istek.Start, end = istek.End, coords };
                await islem.StandardInput.WriteAsync(JsonSerializer.Serialize(veri).AsMemory(), sure.Token);
                islem.StandardInput.Close();
                await islem.WaitForExitAsync(sure.Token);
                await hata;
                using var yanit = JsonDocument.Parse(await cikti);
                var sonuc = yanit.RootElement;
                return sonuc.GetProperty("ok").GetBoolean()
                    ? new OkObjectResult(sonuc.GetProperty("data").Clone())
                    : Hata(sonuc.GetProperty("error").GetString()!, 502);
            }
            finally { if (!islem.HasExited) islem.Kill(true); }
        }
        catch (OperationCanceledException) when (!iptal.IsCancellationRequested) { return Hata("Uydu sorgusu zaman aşımına uğradı.", 504); }
        catch (Exception e) when (e is System.ComponentModel.Win32Exception or IOException or JsonException)
        { return Hata("Uydu işlemcisi çalıştırılamadı. Python kurulumunu kontrol edin.", 503); }
        finally { Kapasite.Release(); }
    }
}
