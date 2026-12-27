using Business.Abstract;
using Dto;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api")]
public class AnalizController(IAnalizService servis) : ControllerBase
{
    [HttpGet("iklim/tahmin")]
    public Task<TahminSonucu> Tahmin(double? lat, double? lng, CancellationToken iptal) =>
        servis.Tahmin(lat, lng, iptal);

    [HttpGet("iklim")]
    public Task<Iklim> IklimGetir(double? lat, double? lng) => servis.IklimGetir(lat, lng);

    [HttpPost("analiz/degerlendir")]
    public Task<AnalizSonucu> Degerlendir(AnalizIstegi istek) => servis.Degerlendir(istek);
}
