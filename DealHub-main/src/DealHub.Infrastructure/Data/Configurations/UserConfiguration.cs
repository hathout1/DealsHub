using DealHub.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DealHub.Infrastructure.Data.Configurations
{
    public class ApplicationUserConfiguration : IEntityTypeConfiguration<ApplicationUser>
    {
        public void Configure(EntityTypeBuilder<ApplicationUser> builder)
        {
            // Map to Identity table
            builder.ToTable("AspNetUsers");

            // Additional properties (do not override Identity core columns like Email/UserName)
            builder.Property(u => u.FirstName)
                   .IsRequired()
                   .HasMaxLength(50);

            builder.Property(u => u.LastName)
                   .IsRequired()
                   .HasMaxLength(50);

            builder.Property(u => u.ProfileImageUrl)
                   .HasMaxLength(500);

            // Relationships
            builder.HasOne(u => u.Governorate)
                .WithMany(g => g.Users)
                .HasForeignKey(u => u.GovernorateId)
                .OnDelete(DeleteBehavior.NoAction);

            builder.HasOne(u => u.City)
                .WithMany(c => c.Users)
                .HasForeignKey(u => u.CityId)
                .OnDelete(DeleteBehavior.NoAction);

            // One-to-One: User -> UserPreference
            builder.HasOne(u => u.UserPreference)
                .WithOne(up => up.User)
                .HasForeignKey<UserPreference>(up => up.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            // One-to-Many: User -> DealHubs (created)
            builder.HasMany(u => u.CreatedHubs)
                .WithOne(h => h.CreatedBy)
                .HasForeignKey(h => h.CreatedByUserId)
                .OnDelete(DeleteBehavior.NoAction);

            // Enum conversions
            builder.Property(u => u.Gender)
                .HasConversion<int>();

            builder.Property(u => u.Status)
                .HasConversion<int>();

            builder.Property(u => u.SubscriptionTier)
                .HasConversion<int>();

            builder.Property(u => u.PreferredClothingSize)
                .HasConversion<int>();
        }
    }
}
