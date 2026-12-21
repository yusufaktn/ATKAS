using Business.Abstract;
using Dto;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api/cbs")]
public class SinirController(ISinirServisi servis) : ControllerBase
{
    [HttpPost("dogrula")]
    public SinirSonucu Dogrula(SinirIstegi istek) => servis.Dogrula(istek.PoligonKoordinatJson);
}
