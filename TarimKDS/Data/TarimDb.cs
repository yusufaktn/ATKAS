using Entity;
using Microsoft.EntityFrameworkCore;

namespace Data;

public class TarimDb(DbContextOptions<TarimDb> options) : DbContext(options)
{
    public DbSet<Parsel> Parseller => Set<Parsel>();
    public DbSet<UrunKriteri> Kriterler => Set<UrunKriteri>();
    public DbSet<Kullanici> Kullanicilar => Set<Kullanici>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        model.Entity<Kullanici>().HasIndex(k => k.Eposta).IsUnique();
        model.Entity<Kullanici>().HasIndex(k => k.FirebaseUid).IsUnique();
        model.Entity<UrunKriteri>().HasIndex(k => k.UrunAdi).IsUnique();
        model.Entity<UrunKriteri>().Property(k => k.NotlarJson).HasColumnType("jsonb");
        model.Entity<MuhendisIncelemesi>().HasKey(i => i.ParselId);
        model.Entity<Parsel>().HasOne(p => p.MuhendisIncelemesi).WithOne()
            .HasForeignKey<MuhendisIncelemesi>(i => i.ParselId);
    }
}
