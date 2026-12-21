using System.Security.Claims;
using Business.Abstract;
using Dto;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api")]
[Authorize(Roles = "ziraat_muhendisi")]
public class ZiraatController(IZiraatService servis, IParselService parselServisi) : ControllerBase
{
    [HttpGet("ziraat/parseller")]
    public Task<IEnumerable<ParselDto>> Liste() => parselServisi.TumunuListele();

    [HttpPost("ziraat/incelemeler")]
    public Task<ParselDto> Incele(IncelemeIstegi istek) =>
        servis.Incele(istek, User.FindFirstValue(ClaimTypes.Email)!, User.FindFirstValue("name"));
}
