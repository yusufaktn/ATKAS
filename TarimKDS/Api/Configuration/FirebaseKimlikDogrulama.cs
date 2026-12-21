using System.Net;
using System.Security.Claims;
using Data.Abstract;
using Microsoft.AspNetCore.Authentication.JwtBearer;

namespace Api.Configuration;

internal static class FirebaseKimlikDogrulama
{
    public static void FirebaseKimlikDogrulamayiEkle(this IServiceCollection services, IConfiguration configuration, bool emulator)
    {
        var firebase = configuration["Firebase:ProjectId"] ?? throw new InvalidOperationException("Firebase:ProjectId gerekli.");
        services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(o =>
        {
            var issuer = $"https://securetoken.google.com/{firebase}";
            o.Authority = emulator ? null : issuer;
            o.Audience = firebase;
            o.MapInboundClaims = false;
            o.TokenValidationParameters.ClockSkew = TimeSpan.Zero;
            o.TokenValidationParameters.ValidAlgorithms = emulator ? ["none"] : ["RS256"];
            o.TokenValidationParameters.RequireSignedTokens = !emulator;
            o.TokenValidationParameters.ValidIssuer = issuer;
            o.Events = new JwtBearerEvents
            {
                OnMessageReceived = ctx =>
                {
                    var adres = ctx.HttpContext.Connection.RemoteIpAddress;
                    if (adres?.IsIPv4MappedToIPv6 == true) adres = adres.MapToIPv4();
                    if (emulator && (adres is null || !IPAddress.IsLoopback(adres)))
                        ctx.Fail("Test oturumu yalnızca yerel bağlantıda kullanılabilir.");
                    return Task.CompletedTask;
                },
                OnTokenValidated = async ctx =>
                {
                    var principal = ctx.Principal!;
                    var uid = principal.FindFirstValue("sub");
                    var eposta = principal.FindFirstValue("email")?.Trim().ToLowerInvariant();
                    if (string.IsNullOrWhiteSpace(uid) || string.IsNullOrWhiteSpace(eposta) ||
                        !bool.TryParse(principal.FindFirstValue("email_verified"), out var dogrulandi) || !dogrulandi)
                    {
                        ctx.Fail("Doğrulanmış Firebase hesabı gerekli.");
                        return;
                    }
                    var repository = ctx.HttpContext.RequestServices.GetRequiredService<IKullaniciRepository>();
                    var kullanici = await repository.EpostaIleOku(eposta);
                    if ((kullanici?.FirebaseUid is string bagliUid && bagliUid != uid) ||
                        await repository.UidBaskaHesabaBagliMi(uid, eposta))
                    {
                        ctx.Fail("E-posta farklı bir hesaba bağlı.");
                        return;
                    }
                    var identity = new ClaimsIdentity(JwtBearerDefaults.AuthenticationScheme);
                    foreach (var claim in principal.Claims.Where(c => c.Type is "name" or "picture" or "sub"))
                        identity.AddClaim(claim);
                    identity.AddClaim(new Claim(ClaimTypes.Email, eposta));
                    if (kullanici?.Aktif != false)
                    {
                        identity.AddClaim(new Claim("atkas_active", "true"));
                        var admin = string.Equals(eposta, configuration["Auth:AdminEmail"], StringComparison.OrdinalIgnoreCase);
                        identity.AddClaim(new Claim(ClaimTypes.Role, admin ? "admin" : kullanici?.Rol ?? "ciftci"));
                    }
                    ctx.Principal = new ClaimsPrincipal(identity);
                }
            };
        });
        services.AddAuthorization(o => o.AddPolicy("Aktif", p => p.RequireClaim("atkas_active", "true")));
    }
}
