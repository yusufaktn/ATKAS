using Business.Abstract;
using Dto;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api")]
public class UrunKriteriController(IUrunKriteriService servis) : ControllerBase
{
    [HttpGet("urun-kriterleri")]
    public Task<IEnumerable<KriterDto>> Liste() => servis.Listele();

    [Authorize(Roles = "admin")]
    [HttpPut("admin/urun-kriterleri/{urunAdi}")]
    public Task<KriterDto> Duzenle(string urunAdi, KriterDegisikligi istek) => servis.Duzenle(urunAdi, istek);
}
