using DealHub.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DealHub.Infrastructure.Data.Configurations
{
    public class OfferConfiguration : IEntityTypeConfiguration<Offer>
    {
        public void Configure(EntityTypeBuilder<Offer> builder)
        {
            builder.ToTable("Offers");

            builder.HasKey(o => o.Id);

            builder.Property(o => o.Title)
                .IsRequired()
                .HasMaxLength(200);

            builder.Property(o => o.Description)
                .HasMaxLength(1000);

            builder.Property(o => o.OriginalPrice)
                .HasColumnType("decimal(18,2)");

            builder.Property(o => o.DiscountedPrice)
                .HasColumnType("decimal(18,2)");

            builder.Property(o => o.Status)
                .HasConversion<int>();

            builder.Property(o => o.RowVersion)
                .IsRowVersion();

            // Indexes
            builder.HasIndex(o => o.CreatedAt);
            builder.HasIndex(o => o.Status);
            builder.HasIndex(o => o.ValidUntil);
            builder.HasIndex(o => o.CategoryId);

            // Relationships
            builder.HasOne(o => o.CreatedBy)
                .WithMany()
                .HasForeignKey(o => o.CreatedByUserId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(o => o.Category)
                .WithMany(c => c.Offers)
                .HasForeignKey(o => o.CategoryId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasMany(o => o.OfferGovernorates)
                .WithOne(og => og.Offer)
                .HasForeignKey(og => og.OfferId);
        }
    }
}
