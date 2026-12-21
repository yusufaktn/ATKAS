using Data;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api/health")]
public class SaglikController(TarimDb db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Saglik() => await db.Database.CanConnectAsync()
        ? Ok(new { ok = true, servis = "ATKAS Lapseki API" })
        : StatusCode(503, new { ok = false, hata = "PostgreSQL bağlantısı kurulamadı." });
}
