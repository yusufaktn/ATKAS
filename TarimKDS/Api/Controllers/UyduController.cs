using System.Security.Claims;
using Business.Abstract;
using Dto;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController, Authorize(Policy = "Aktif"), Route("api/atkas-uydu")]
public class UyduController(IUyduService uydu) : ControllerBase
{
    [HttpPost("analiz"), ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
    public async Task<IActionResult> Analiz(UyduSorgusu istek, CancellationToken iptal)
    {
        var eposta = User.FindFirstValue(ClaimTypes.Email);
        if (string.IsNullOrEmpty(eposta)) return Forbid();
        var coords = await uydu.SiniriHazirla(istek, eposta);
        if (coords == null) return NotFound(new { hata = "Kayıtlı tarla bulunamadı." });
        return await UyduAnalizi.Calistir(istek, coords, iptal);
    }
}
