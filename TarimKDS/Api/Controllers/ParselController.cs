using System.Security.Claims;
using Business.Abstract;
using Dto;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api")]
public class ParselController(IParselService servis) : ControllerBase
{
    private string? Eposta => User.FindFirstValue(ClaimTypes.Email);

    [HttpGet("parseller")]
    public Task<IEnumerable<ParselDto>> Liste() =>
        servis.Listele(User.HasClaim("atkas_active", "true") ? Eposta : null);

    [Authorize(Roles = "admin")]
    [HttpGet("admin/parseller")]
    public Task<IEnumerable<ParselDto>> YonetimListesi() => servis.TumunuListele();

    [Authorize(Policy = "Aktif")]
    [HttpPost("parseller")]
    public async Task<IActionResult> Kaydet(ParselDto istek) =>
        StatusCode(201, await servis.Kaydet(istek, Eposta!, User.IsInRole("admin")));

    [Authorize(Policy = "Aktif")]
    [HttpPut("parseller/{id:int}/takvim")]
    [RequestSizeLimit(524288)]
    public Task<UretimTakvimiDto> Takvim(int id, UretimTakvimiDto istek) =>
        servis.TakvimKaydet(id, istek, Eposta!);

    [Authorize(Policy = "Aktif")]
    [HttpDelete("parseller/{id:int}")]
    public async Task<IActionResult> Sil(int id)
    {
        await servis.Sil(id, Eposta!, User.IsInRole("admin"));
        return Ok(new { silinenId = id });
    }
}
