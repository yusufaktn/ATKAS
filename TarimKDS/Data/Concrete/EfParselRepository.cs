using Entity;
using Microsoft.EntityFrameworkCore;

using Data.Abstract;

namespace Data.Concrete;

public sealed class EfParselRepository(TarimDb db) : IParselRepository
{
    private IQueryable<Parsel> Detaylar => db.Parseller
        .Include(p => p.ToprakAnalizleri)
        .Include(p => p.MuhendisIncelemesi);

    public Task<List<Parsel>> GorunurListe(string? eposta) => Detaylar.AsNoTracking()
        .Where(p => p.OrnekMi || (eposta != null && p.SahipEposta == eposta))
        .OrderByDescending(p => p.Id).ToListAsync();

    public Task<List<Parsel>> TumunuListele() => Detaylar.AsNoTracking()
        .OrderByDescending(p => p.Id).ToListAsync();

    public Task<Parsel?> DetayBul(int id) => Detaylar.SingleOrDefaultAsync(p => p.Id == id);
    public ValueTask<Parsel?> Bul(int id) => db.Parseller.FindAsync(id);
    public void Ekle(Parsel parsel) => db.Parseller.Add(parsel);
    public Task<bool> DefterKaydiVar(int parselId) => db.DefterKayitlari.AnyAsync(k => k.ParselId == parselId);
    public void Sil(Parsel parsel) => db.Parseller.Remove(parsel);
    public Task Kaydet() => db.SaveChangesAsync();
}
