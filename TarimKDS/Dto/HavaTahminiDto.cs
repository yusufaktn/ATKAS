namespace Dto;

public record TahminGunu(DateOnly Tarih, double EnDusuk, double EnYuksek, double YagisMm,
    double HamleKmh, double Et0Mm, string[] Uyarilar);
public record TahminSonucu(string Durum, TahminGunu[] Gunler);
