using DealHub.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace DealHub.Infrastructure.Data.Seeders
{
    public static class CitySeeder
    {
        public static void Seed(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<City>().HasData(
                // Cairo (1)
                new City { Id = 1, NameEn = "Cairo City", NameAr = "مدينة القاهرة", GovernorateId = 1 },
                new City { Id = 2, NameEn = "Helwan", NameAr = "حلوان", GovernorateId = 1 },
                new City { Id = 3, NameEn = "6th of October", NameAr = "السادس من أكتوبر", GovernorateId = 1 },
                new City { Id = 4, NameEn = "New Cairo", NameAr = "القاهرة الجديدة", GovernorateId = 1 },
                new City { Id = 5, NameEn = "Maadi", NameAr = "المعادي", GovernorateId = 1 },

                // Alexandria (2)
                new City { Id = 6, NameEn = "Alexandria City", NameAr = "مدينة الإسكندرية", GovernorateId = 2 },
                new City { Id = 7, NameEn = "Borg El Arab", NameAr = "برج العرب", GovernorateId = 2 },
                new City { Id = 8, NameEn = "New Administrative Capital", NameAr = "العاصمة الإدارية الجديدة", GovernorateId = 2 },

                // Giza (3)
                new City { Id = 9, NameEn = "Giza City", NameAr = "مدينة الجيزة", GovernorateId = 3 },
                new City { Id = 10, NameEn = "6th of October City", NameAr = "مدينة السادس من أكتوبر", GovernorateId = 3 },
                new City { Id = 11, NameEn = "Sheikh Zayed", NameAr = "الشيخ زايد", GovernorateId = 3 },
                new City { Id = 12, NameEn = "Zawiya El Hamra", NameAr = "زاوية الحمراء", GovernorateId = 3 },

                // Dakahlia (4)
                new City { Id = 13, NameEn = "Mansoura", NameAr = "المنصورة", GovernorateId = 4 },
                new City { Id = 14, NameEn = "Talkha", NameAr = "طلخا", GovernorateId = 4 },
                new City { Id = 15, NameEn = "Aga", NameAr = "آجا", GovernorateId = 4 },
                new City { Id = 16, NameEn = "Sinbellawain", NameAr = "سنبلاوين", GovernorateId = 4 },

                // Red Sea (5)
                new City { Id = 17, NameEn = "Hurghada", NameAr = "الغردقة", GovernorateId = 5 },
                new City { Id = 18, NameEn = "Safaga", NameAr = "سفاجا", GovernorateId = 5 },
                new City { Id = 19, NameEn = "Marsa Alam", NameAr = "مرسى علم", GovernorateId = 5 },

                // Beheira (6)
                new City { Id = 20, NameEn = "Damanhur", NameAr = "دمنهور", GovernorateId = 6 },
                new City { Id = 21, NameEn = "Rashid", NameAr = "رشيد", GovernorateId = 6 },
                new City { Id = 22, NameEn = "Kafr El Dawwar", NameAr = "كفر الدوار", GovernorateId = 6 },

                // Fayoum (7)
                new City { Id = 23, NameEn = "Fayoum City", NameAr = "مدينة الفيوم", GovernorateId = 7 },
                new City { Id = 24, NameEn = "Sennuris", NameAr = "سنورس", GovernorateId = 7 },
                new City { Id = 25, NameEn = "Ibshaway", NameAr = "إبشواي", GovernorateId = 7 },

                // Gharbia (8)
                new City { Id = 26, NameEn = "Tanta", NameAr = "طنطا", GovernorateId = 8 },
                new City { Id = 27, NameEn = "Kafr El Zayat", NameAr = "كفر الزيات", GovernorateId = 8 },
                new City { Id = 28, NameEn = "Samannoud", NameAr = "سمنود", GovernorateId = 8 },

                // Ismailia (9)
                new City { Id = 29, NameEn = "Ismailia City", NameAr = "مدينة الإسماعيلية", GovernorateId = 9 },
                new City { Id = 30, NameEn = "Port Tawfik", NameAr = "بور توفيق", GovernorateId = 9 },

                // Menofia (10)
                new City { Id = 31, NameEn = "Shibin El Kom", NameAr = "شبين الكوم", GovernorateId = 10 },
                new City { Id = 32, NameEn = "Menouf", NameAr = "منوف", GovernorateId = 10 },

                // Qalyubia (11)
                new City { Id = 33, NameEn = "Benha", NameAr = "بنها", GovernorateId = 11 },
                new City { Id = 34, NameEn = "Qalyub", NameAr = "قليوب", GovernorateId = 11 },
                new City { Id = 35, NameEn = "Shubra El Khayma", NameAr = "شبرا الخيمة", GovernorateId = 11 },

                // New Valley (12)
                new City { Id = 36, NameEn = "Kharga", NameAr = "الخارجة", GovernorateId = 12 },
                new City { Id = 37, NameEn = "Dakhla", NameAr = "الداخلة", GovernorateId = 12 },

                // Sharqia (13)
                new City { Id = 38, NameEn = "Zagazig", NameAr = "الزقازيق", GovernorateId = 13 },
                new City { Id = 39, NameEn = "Ismailia", NameAr = "الإسماعيلية", GovernorateId = 13 },
                new City { Id = 40, NameEn = "Bilbeis", NameAr = "بلبيس", GovernorateId = 13 },

                // Suez (14)
                new City { Id = 41, NameEn = "Suez City", NameAr = "مدينة السويس", GovernorateId = 14 },
                new City { Id = 42, NameEn = "Ain Sokhna", NameAr = "عين السخنة", GovernorateId = 14 },

                // Aswan (15)
                new City { Id = 43, NameEn = "Aswan City", NameAr = "مدينة أسوان", GovernorateId = 15 },
                new City { Id = 44, NameEn = "Abu Simbel", NameAr = "أبو سمبل", GovernorateId = 15 },

                // Assiut (16)
                new City { Id = 45, NameEn = "Assiut City", NameAr = "مدينة أسيوط", GovernorateId = 16 },
                new City { Id = 46, NameEn = "Dayrut", NameAr = "ديروط", GovernorateId = 16 },

                // Beni Suef (17)
                new City { Id = 47, NameEn = "Beni Suef City", NameAr = "مدينة بني سويف", GovernorateId = 17 },
                new City { Id = 48, NameEn = "Fashn", NameAr = "فاشن", GovernorateId = 17 },

                // Damietta (18)
                new City { Id = 49, NameEn = "Damietta City", NameAr = "مدينة دمياط", GovernorateId = 18 },
                new City { Id = 50, NameEn = "New Damietta", NameAr = "دمياط الجديدة", GovernorateId = 18 },

                // Kafr El-Sheikh (19)
                new City { Id = 51, NameEn = "Kafr El-Sheikh City", NameAr = "مدينة كفر الشيخ", GovernorateId = 19 },
                new City { Id = 52, NameEn = "Desouq", NameAr = "ديسوق", GovernorateId = 19 },

                // Luxor (20)
                new City { Id = 53, NameEn = "Luxor City", NameAr = "مدينة الأقصر", GovernorateId = 20 },
                new City { Id = 54, NameEn = "Karnak", NameAr = "الكرنك", GovernorateId = 20 },

                // Matruh (21)
                new City { Id = 55, NameEn = "Marsa Matruh", NameAr = "مرسى مطروح", GovernorateId = 21 },
                new City { Id = 56, NameEn = "Siwa", NameAr = "سيوة", GovernorateId = 21 },

                // Minya (23)
                new City { Id = 57, NameEn = "Minya City", NameAr = "مدينة المنيا", GovernorateId = 23 },
                new City { Id = 58, NameEn = "Beni Mazar", NameAr = "بني مزار", GovernorateId = 23 },

                // Monufia (24)
                new City { Id = 59, NameEn = "Shibin El Kom", NameAr = "شبين الكوم", GovernorateId = 24 },
                new City { Id = 60, NameEn = "Menouf", NameAr = "منوف", GovernorateId = 24 },

                // North Sinai (25)
                new City { Id = 61, NameEn = "Arish", NameAr = "العريش", GovernorateId = 25 },
                new City { Id = 62, NameEn = "Rafah", NameAr = "رفح", GovernorateId = 25 },

                // Port Said (26)
                new City { Id = 63, NameEn = "Port Said City", NameAr = "مدينة بور سعيد", GovernorateId = 26 },
                new City { Id = 64, NameEn = "Port Fuad", NameAr = "بور فؤاد", GovernorateId = 26 },

                // South Sinai (27)
                new City { Id = 65, NameEn = "Sharm El-Sheikh", NameAr = "شرم الشيخ", GovernorateId = 27 },
                new City { Id = 66, NameEn = "Dahab", NameAr = "داهب", GovernorateId = 27 },
                new City { Id = 67, NameEn = "Nuweiba", NameAr = "نويبع", GovernorateId = 27 }
            );
        }
    }
}
