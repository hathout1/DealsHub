using DealHub.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DealHub.Infrastructure.Data.Configurations
{
    public class SubscriptionConfiguration : IEntityTypeConfiguration<Subscription>
    {
        public void Configure(EntityTypeBuilder<Subscription> builder)
        {
            builder.ToTable("Subscriptions");

            builder.HasKey(s => s.Id);

            builder.Property(s => s.Amount)
                   .HasColumnType("decimal(18,2)");

            builder.Property(s => s.Tier)
                   .HasConversion<int>();

            builder.Property(s => s.PaymentStatus)
                   .HasConversion<int>();

            // Indexes
            builder.HasIndex(s => s.UserId);
            builder.HasIndex(s => s.IsActive);
            builder.HasIndex(s => s.ExpiryDate);

            // Relationships
            builder.HasOne(s => s.User)
                   .WithMany(u => u.Subscriptions)
                   .HasForeignKey(s => s.UserId)
                   .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
