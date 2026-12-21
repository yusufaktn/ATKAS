namespace Data.Abstract;

public sealed class KullaniciKayitCakismasiException(Exception neden)
    : Exception("Bu e-posta adresi veya Firebase hesabı zaten kayıtlı.", neden);
