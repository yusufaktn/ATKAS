using Business.Abstract;
using Dto;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api")]
public class AnalizController(IAnalizService servis) : ControllerBase
{
    [HttpGet("iklim")]
    public Task<Iklim> IklimGetir(double? lat, double? lng) => servis.IklimGetir(lat, lng);

    [HttpPost("analiz/degerlendir")]
    public Task<AnalizSonucu> Degerlendir(AnalizIstegi istek) => servis.Degerlendir(istek);
}
