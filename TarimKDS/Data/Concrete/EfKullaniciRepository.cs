using Entity;
using Npgsql;
using Microsoft.EntityFrameworkCore;

using Data.Abstract;

namespace Data.Concrete;

public sealed class EfKullaniciRepository(TarimDb db) : IKullaniciRepository
{
    public Task<Kullanici?> UidIleBul(string uid) =>
        db.Kullanicilar.SingleOrDefaultAsync(k => k.FirebaseUid == uid);

    public Task<Kullanici?> BaglanmamisHesabiBul(string eposta) =>
        db.Kullanicilar.SingleOrDefaultAsync(k => k.FirebaseUid == null && k.Eposta == eposta);

    public Task<Kullanici?> EpostaIleOku(string? eposta) =>
        db.Kullanicilar.AsNoTracking().SingleOrDefaultAsync(k => k.Eposta == eposta);

    public Task<bool> UidBaskaHesabaBagliMi(string uid, string eposta) =>
        db.Kullanicilar.AnyAsync(k => k.FirebaseUid == uid && k.Eposta != eposta);

    public Task<List<Kullanici>> Listele() =>
        db.Kullanicilar.AsNoTracking().OrderBy(k => k.AdSoyad).ToListAsync();

    public ValueTask<Kullanici?> Bul(string id) => db.Kullanicilar.FindAsync(id);
    public void Ekle(Kullanici kullanici) => db.Kullanicilar.Add(kullanici);
    public async Task Kaydet()
    {
        try
        {
            await db.SaveChangesAsync();
        }
        catch (DbUpdateException e) when (e.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
        {
            throw new KullaniciKayitCakismasiException(e);
        }
    }
}
