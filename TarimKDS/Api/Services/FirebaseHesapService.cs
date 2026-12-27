using System.Text.Json;
using Business.Abstract;
using Business.Validation;

namespace Api.Services;

internal sealed class FirebaseHesapService(HttpClient http, IConfiguration config) : IFirebaseHesapService
{
    public async Task<(string Uid, string IdToken)> Olustur(string eposta, string sifre)
    {
        var sonuc = await Gonder("signUp", new { email = eposta, password = sifre, returnSecureToken = true });
        if (sonuc.TryGetProperty("localId", out var uid) && uid.GetString() is { Length: > 0 } kullaniciId &&
            sonuc.TryGetProperty("idToken", out var token) && token.GetString() is { Length: > 0 } idToken)
            return (kullaniciId, idToken);

        throw ServisHatasi();
    }

    public async Task Sil(string idToken) => await Gonder("delete", new { idToken });

    private async Task<JsonElement> Gonder(string islem, object veri)
    {
        var emulator = config.GetValue<bool>("Firebase:UseAuthEmulator");
        var apiKoku = emulator
            ? "http://127.0.0.1:9099/identitytoolkit.googleapis.com"
            : "https://identitytoolkit.googleapis.com";
        var anahtar = emulator ? "demo-atkas" : config["Firebase:WebApiKey"];
        if (string.IsNullOrWhiteSpace(anahtar))
            throw ServisHatasi("Firebase Web API anahtarı sunucuda ayarlanmalı.");

        try
        {
            using var yanit = await http.PostAsJsonAsync(
                $"{apiKoku}/v1/accounts:{islem}?key={Uri.EscapeDataString(anahtar)}", veri);
            var json = await yanit.Content.ReadFromJsonAsync<JsonElement>();
            if (yanit.IsSuccessStatusCode) return json;

            var kod = json.TryGetProperty("error", out var hata) && hata.TryGetProperty("message", out var mesaj)
                ? mesaj.GetString()?.Split(':', 2)[0].Trim()
                : null;
            throw kod switch
            {
                "EMAIL_EXISTS" => new IsKuraliException(IsKuraliHatasi.Cakisma, "Bu e-posta için bir Firebase hesabı zaten var."),
                "WEAK_PASSWORD" or "PASSWORD_DOES_NOT_MEET_REQUIREMENTS" =>
                    new IsKuraliException(IsKuraliHatasi.GecersizIstek, "Şifre Firebase şifre kurallarını karşılamıyor."),
                "INVALID_EMAIL" => new IsKuraliException(IsKuraliHatasi.GecersizIstek, "Geçerli bir e-posta adresi girin."),
                "OPERATION_NOT_ALLOWED" or "PASSWORD_LOGIN_DISABLED" =>
                    ServisHatasi("Firebase Authentication’da E-posta/Şifre yöntemi etkinleştirilmeli."),
                _ => ServisHatasi()
            };
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or JsonException or InvalidOperationException)
        {
            throw ServisHatasi();
        }
    }

    private static IsKuraliException ServisHatasi(string mesaj = "Firebase hesap işlemi tamamlanamadı.") =>
        new(IsKuraliHatasi.HizmetKullanilamiyor, mesaj);
}
