using DealHub.Domain.Entities;
using DealHub.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace DealHub.Infrastructure.Data.Seeders
{
    public static class RoleSeeder
    {
        public static void Seed(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<Role>().HasData(
                new Role
                {
                    Id = 1,
                    RoleType = RoleType.Admin,
                    Name = "Administrator",
                    Description = "Full system access"
                },
                new Role
                {
                    Id = 2,
                    RoleType = RoleType.User,
                    Name = "Regular User",
                    Description = "Basic features access"
                },
                new Role
                {
                    Id = 3,
                    RoleType = RoleType.Premium,
                    Name = "Premium User",
                    Description = "Paid subscription features"
                }
            );
        }
    }
}
