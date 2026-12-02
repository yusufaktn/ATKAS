using System.Security.Claims;
using Business.Abstract;
using Dto;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api")]
public class ZiraatController(IZiraatService servis) : ControllerBase
{
    [Authorize(Roles = "ziraat_muhendisi,admin")]
    [HttpGet("ziraat/parseller")]
    public Task<IEnumerable<ParselDto>> Liste() => servis.Listele();

    [Authorize(Roles = "ziraat_muhendisi,admin")]
    [HttpPost("ziraat/incelemeler")]
    public Task<ParselDto> Incele(IncelemeIstegi istek) =>
        servis.Incele(istek, User.FindFirstValue(ClaimTypes.Email)!, User.FindFirstValue("name"));
}
