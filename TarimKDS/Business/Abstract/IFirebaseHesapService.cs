namespace Business.Abstract;

public interface IFirebaseHesapService
{
    Task<(string Uid, string IdToken)> Olustur(string eposta, string sifre);
    Task Sil(string idToken);
}
