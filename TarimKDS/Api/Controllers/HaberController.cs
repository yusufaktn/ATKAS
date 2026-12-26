using Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController, AllowAnonymous, Route("api/haberler")]
public class HaberController(HaberYayini yayin) : ControllerBase
{
    [HttpGet]
    public IActionResult Get()
    {
        var son = yayin.Son;
        if (son is null) return Accepted();
        var etag = $"\"{son.Turkiye.SonBasari?.Ticks}-{son.Dunya.SonBasari?.Ticks}-{son.Turkiye.Haberler.Length}-{son.Dunya.Haberler.Length}-{son.Turkiye.Kesinti}-{son.Dunya.Kesinti}-{son.Dunya.Haberler.Count(h=>h.Turkce != null)}\"";
        Response.Headers.ETag = etag;
        Response.Headers.CacheControl = "no-cache";
        if (Request.Headers.IfNoneMatch.Contains(etag)) return StatusCode(304);
        return Ok(son);
    }
}
