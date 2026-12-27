using System.Threading.RateLimiting;
using Api.Configuration;
using Api.Middleware;
using Data;
using Microsoft.EntityFrameworkCore;

var komut = args.FirstOrDefault();
var builder = WebApplication.CreateBuilder(komut is "seed" or "import" ? [] : args);
builder.Configuration.AddUserSecrets<Program>(optional: true).AddEnvironmentVariables();
var emulator = builder.Configuration.GetValue<bool>("Firebase:UseAuthEmulator");
if (emulator && (!builder.Environment.IsDevelopment() || builder.Configuration["Firebase:ProjectId"] != "demo-atkas"))
    throw new InvalidOperationException("Firebase emülatörü yalnızca demo-atkas geliştirme ortamında kullanılabilir.");

var baglanti = emulator
    ? builder.Configuration.GetConnectionString("AtkasTest")
        ?? throw new InvalidOperationException("ConnectionStrings:AtkasTest gerekli.")
    : builder.Configuration.GetConnectionString("Atkas")
        ?? "Host=127.0.0.1;Port=5432;Database=atkas_dev;Username=atkas";
builder.Services.AddDbContext<TarimDb>(o => o.UseNpgsql(baglanti));
builder.Services.TarimServisleriniEkle(builder.Configuration);
builder.Services.AddControllers();
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.AddPolicy("kayit", context => RateLimitPartition.GetFixedWindowLimiter(
        context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
        _ => new FixedWindowRateLimiterOptions { PermitLimit = 8, Window = TimeSpan.FromMinutes(5) }));
});
var frontendOrigin = builder.Configuration["Frontend:Origin"];
if (!string.IsNullOrWhiteSpace(frontendOrigin))
    builder.Services.AddCors(o => o.AddDefaultPolicy(p => p.WithOrigins(frontendOrigin)
        .AllowAnyHeader().AllowAnyMethod()));
builder.Services.FirebaseKimlikDogrulamayiEkle(builder.Configuration, emulator);

var app = builder.Build();
if (komut is "seed" or "import")
{
    await using var scope = app.Services.CreateAsyncScope();
    await BaslangicVerisi.Yukle(scope.ServiceProvider.GetRequiredService<TarimDb>(), komut,
        args.Length == 2 ? args[1] : null);
    return;
}

app.FrontendiSun();
app.UseMiddleware<ApiHataMiddleware>();
if (!string.IsNullOrWhiteSpace(frontendOrigin)) app.UseCors();
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.Run();
