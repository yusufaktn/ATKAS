using System.Security.Claims;
using Business.Abstract;
using Dto;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api")]
public class KullaniciController(IKullaniciService servis) : ControllerBase
{
    [AllowAnonymous, HttpPost("auth/kayit")]
    [Microsoft.AspNetCore.RateLimiting.EnableRateLimiting("kayit")]
    public async Task<IActionResult> Kaydol(KayitIstegi istek)
    {
        await servis.Kaydol(istek);
        return StatusCode(201);
    }

    [Authorize(Policy = "Aktif")]
    [HttpPost("auth/oturum")]
    public Task<KullaniciDto> Oturum() =>
        servis.Oturum(User.FindFirstValue("sub")!, User.FindFirstValue(ClaimTypes.Email)!,
            User.FindFirstValue("name"), User.FindFirstValue("picture"));

    [Authorize(Roles = "admin")]
    [HttpGet("admin/kullanicilar")]
    public Task<IEnumerable<KullaniciDto>> Liste() => servis.Listele();

    [Authorize(Roles = "admin")]
    [HttpPost("admin/kullanicilar")]
    public async Task<IActionResult> Ekle(KullaniciIstegi istek) => StatusCode(201, await servis.Ekle(istek));

    [Authorize(Roles = "admin")]
    [HttpPut("admin/kullanicilar/{id}/rol")]
    public Task<KullaniciDto> Rol(string id, RolIstegi istek) => servis.Rol(id, istek);

    [Authorize(Roles = "admin")]
    [HttpPut("admin/kullanicilar/{id}/durum")]
    public Task<KullaniciDto> Durum(string id, DurumIstegi istek) => servis.Durum(id, istek);
}
