using DealHub.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace DealHub.Infrastructure.Data.Seeders
{
    public static class CategorySeeder
    {
        public static void Seed(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<Category>().HasData(
                new Category { Id = 1, NameEn = "Food & Restaurants", NameAr = "مطاعم وأكل", IconUrl = "restaurant", IsActive = true },
                new Category { Id = 2, NameEn = "Fashion & Clothing", NameAr = "أزياء وملابس", IconUrl = "checkroom", IsActive = true },
                new Category { Id = 3, NameEn = "Electronics", NameAr = "إلكترونيات", IconUrl = "devices", IsActive = true },
                new Category { Id = 4, NameEn = "Travel & Tourism", NameAr = "سفر وسياحة", IconUrl = "flight", IsActive = true },
                new Category { Id = 5, NameEn = "Health & Beauty", NameAr = "صحة وجمال", IconUrl = "spa", IsActive = true },
                new Category { Id = 6, NameEn = "Sports & Fitness", NameAr = "رياضة ولياقة", IconUrl = "fitness_center", IsActive = true },
                new Category { Id = 7, NameEn = "Home & Furniture", NameAr = "منزل وأثاث", IconUrl = "home", IsActive = true },
                new Category { Id = 8, NameEn = "Services", NameAr = "خدمات", IconUrl = "build", IsActive = true }
            );
        }
    }
}
