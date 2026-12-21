using System.Security.Claims;
using Business.Abstract;
using Dto;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Authorize(Policy = "Aktif")]
[Route("api/parseller/{parselId:int}/defter/{yil:int}")]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public class DefterController(IDefterService servis) : ControllerBase
{
    private string? Eposta => User.FindFirstValue(ClaimTypes.Email);
    private bool Admin => User.IsInRole("admin");

    [HttpGet]
    public Task<DefterOzeti> Listele(int parselId, int yil) => servis.Listele(parselId, yil, Eposta, Admin);

    [HttpPost]
    public async Task<IActionResult> Ekle(int parselId, int yil, DefterIstegi istek) =>
        StatusCode(201, await servis.Ekle(parselId, yil, Eposta, Admin, istek));

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Sil(int parselId, int yil, int id)
    {
        await servis.Sil(parselId, yil, Eposta, Admin, id);
        return NoContent();
    }
}
