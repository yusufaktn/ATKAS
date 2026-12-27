using System.Security.Claims;
using Business.Abstract;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController, Authorize(Policy = "Aktif"), Route("api/atkas-uydu")]
public class UyduController(IParselService parseller) : ControllerBase
{
    public record Sorgu(int? Id, string Sensor, DateOnly Start, DateOnly End, bool Onay);

    [HttpPost("analiz"), ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
    public async Task<IActionResult> Analiz(Sorgu istek, CancellationToken iptal)
    {
        if (!istek.Onay || istek.Sensor is not ("s2" or "s1" or "s3" or "ls" or "smap" or "modis" or "modist"))
            return BadRequest(new { hata = "Uydu seçimi ve veri paylaşım onayı gerekli." });
        var gun = istek.End.DayNumber - istek.Start.DayNumber;
        if (gun < 1 || gun > (istek.Sensor == "s3" ? 31 : istek.Sensor == "s2" ? 366 : 90) || istek.Start.Year < 2013 ||
            istek.End > DateOnly.FromDateTime(DateTime.UtcNow).AddDays(1))
            return BadRequest(new { hata = "Geçerli bir tarih aralığı seçin." });
        if (istek.Id is not > 0) return BadRequest(new { hata = "Önce tarlayı kaydedin." });
        var eposta = User.FindFirstValue(ClaimTypes.Email);
        if (string.IsNullOrEmpty(eposta)) return Forbid();
        var tarla = (await parseller.Listele(eposta)).FirstOrDefault(p =>
            p.Id == istek.Id && !p.OrnekMi && string.Equals(p.SahipEposta, eposta, StringComparison.OrdinalIgnoreCase));
        if (tarla == null) return NotFound(new { hata = "Kayıtlı tarla bulunamadı." });
        return await UyduAnalizi.Calistir(istek, tarla.PoligonKoordinatJson, iptal);
    }
}
