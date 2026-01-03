using DealHub.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace DealHub.Infrastructure.Data.Seeders
{
    public static class GovernorateSeeder
    {
        public static void Seed(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<Governorate>().HasData(
                new Governorate { Id = 1, NameEn = "Cairo", NameAr = "القاهرة", Code = "CAI" },
                new Governorate { Id = 2, NameEn = "Alexandria", NameAr = "الإسكندرية", Code = "ALX" },
                new Governorate { Id = 3, NameEn = "Giza", NameAr = "الجيزة", Code = "GIZ" },
                new Governorate { Id = 4, NameEn = "Dakahlia", NameAr = "الدقهلية", Code = "DKH" },
                new Governorate { Id = 5, NameEn = "Red Sea", NameAr = "البحر الأحمر", Code = "RDS" },
                new Governorate { Id = 6, NameEn = "Beheira", NameAr = "البحيرة", Code = "BHR" },
                new Governorate { Id = 7, NameEn = "Fayoum", NameAr = "الفيوم", Code = "FYM" },
                new Governorate { Id = 8, NameEn = "Gharbia", NameAr = "الغربية", Code = "GRB" },
                new Governorate { Id = 9, NameEn = "Ismailia", NameAr = "الإسماعيلية", Code = "ISM" },
                new Governorate { Id = 10, NameEn = "Menofia", NameAr = "المنوفية", Code = "MNF" },
                new Governorate { Id = 11, NameEn = "Qalyubia", NameAr = "القليوبية", Code = "QLY" },
                new Governorate { Id = 12, NameEn = "New Valley", NameAr = "الوادي الجديد", Code = "WAD" },
                new Governorate { Id = 13, NameEn = "Sharqia", NameAr = "الشرقية", Code = "SHQ" },
                new Governorate { Id = 14, NameEn = "Suez", NameAr = "السويس", Code = "SUZ" },
                new Governorate { Id = 15, NameEn = "Aswan", NameAr = "أسوان", Code = "ASW" },
                new Governorate { Id = 16, NameEn = "Assiut", NameAr = "أسيوط", Code = "AST" },
                new Governorate { Id = 17, NameEn = "Beni Suef", NameAr = "بني سويف", Code = "BNS" },
                new Governorate { Id = 18, NameEn = "Damietta", NameAr = "دمياط", Code = "DM" },
                new Governorate { Id = 19, NameEn = "Kafr El-Sheikh", NameAr = "كفر الشيخ", Code = "KFS" },
                new Governorate { Id = 20, NameEn = "Luxor", NameAr = "الأقصر", Code = "LX" },
                new Governorate { Id = 21, NameEn = "Matruh", NameAr = "مطروح", Code = "MT" },
                new Governorate { Id = 23, NameEn = "Minya", NameAr = "المنيا", Code = "MN" },
                new Governorate { Id = 24, NameEn = "Monufia", NameAr = "المنوفية", Code = "MNF" },
                new Governorate { Id = 25, NameEn = "North Sinai", NameAr = "شمال سيناء", Code = "NS" },
                new Governorate { Id = 26, NameEn = "Port Said", NameAr = "بور سعيد", Code = "PTS" },
                new Governorate { Id = 27, NameEn = "South Sinai", NameAr = "جنوب سيناء", Code = "SS" }
            );
        }
    }
}
