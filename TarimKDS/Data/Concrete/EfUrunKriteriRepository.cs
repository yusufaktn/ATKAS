using Entity;
using Microsoft.EntityFrameworkCore;

using Data.Abstract;

namespace Data.Concrete;

public sealed class EfUrunKriteriRepository(TarimDb db) : IUrunKriteriRepository
{
    public Task<List<UrunKriteri>> Listele() =>
        db.Kriterler.AsNoTracking().OrderBy(k => k.Id).ToListAsync();

    public Task<UrunKriteri?> Bul(string urunAdi) =>
        db.Kriterler.SingleOrDefaultAsync(k => k.UrunAdi == urunAdi);

    public Task Kaydet() => db.SaveChangesAsync();
}
