using Entity;
using Microsoft.EntityFrameworkCore;

namespace Data;

public class TarimDb(DbContextOptions<TarimDb> options) : DbContext(options)
{
    public DbSet<DefterKaydi> DefterKayitlari => Set<DefterKaydi>();
    public DbSet<Parsel> Parseller => Set<Parsel>();
    public DbSet<UrunKriteri> Kriterler => Set<UrunKriteri>();
    public DbSet<Kullanici> Kullanicilar => Set<Kullanici>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        var defter = model.Entity<DefterKaydi>();
        defter.HasOne<Parsel>().WithMany().HasForeignKey(k => k.ParselId).OnDelete(DeleteBehavior.Restrict);
        defter.HasIndex(k => new { k.ParselId, k.Tarih });
        defter.Property(k => k.Miktar).HasPrecision(12, 3);
        defter.Property(k => k.BirimFiyati).HasPrecision(11, 2);
        model.Entity<Kullanici>().Property(k => k.FirmaAdi).HasMaxLength(140);
        model.Entity<Kullanici>().Property(k => k.Telefon).HasMaxLength(16);
        model.Entity<Kullanici>().HasIndex(k => k.Eposta).IsUnique();
        model.Entity<Kullanici>().HasIndex(k => k.FirebaseUid).IsUnique();
        model.Entity<UrunKriteri>().HasIndex(k => k.UrunAdi).IsUnique();
        model.Entity<UrunKriteri>().Property(k => k.NotlarJson).HasColumnType("jsonb");
        model.Entity<MuhendisIncelemesi>().HasKey(i => i.ParselId);
        model.Entity<Parsel>().HasOne(p => p.MuhendisIncelemesi).WithOne()
            .HasForeignKey<MuhendisIncelemesi>(i => i.ParselId);
    }
}
