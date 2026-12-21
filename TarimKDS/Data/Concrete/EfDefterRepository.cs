using Data.Abstract;
using Entity;
using Microsoft.EntityFrameworkCore;

namespace Data.Concrete;

public sealed class EfDefterRepository(TarimDb db) : IDefterRepository
{
    private IQueryable<DefterKaydi> Sezon(int parselId, int yil) =>
        db.DefterKayitlari.Where(k => k.ParselId == parselId &&
            k.Tarih >= new DateOnly(yil, 1, 1) && k.Tarih <= new DateOnly(yil, 12, 31));

    public Task<List<DefterKaydi>> Listele(int parselId, int yil) =>
        Sezon(parselId, yil).AsNoTracking().OrderByDescending(k => k.Tarih).ThenByDescending(k => k.Id).ToListAsync();

    public async Task Ekle(DefterKaydi kayit)
    {
        db.DefterKayitlari.Add(kayit);
        await db.SaveChangesAsync();
    }

    public Task<bool> KayitVar(int parselId) => db.DefterKayitlari.AnyAsync(k => k.ParselId == parselId);

    public async Task<bool> Sil(int parselId, int yil, int id) =>
        await Sezon(parselId, yil).Where(k => k.Id == id).ExecuteDeleteAsync() == 1;
}
