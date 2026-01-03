using DealHub.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DealHub.Infrastructure.Data.Configurations
{
    public class OfferGovernorateConfiguration : IEntityTypeConfiguration<OfferGovernorate>
    {
        public void Configure(EntityTypeBuilder<OfferGovernorate> builder)
        {
            builder.ToTable("OfferGovernorates");

            builder.HasKey(og => og.Id);


            // Relationships
            builder.HasOne(og => og.Offer)
                .WithMany(o => o.OfferGovernorates)
                .HasForeignKey(og => og.OfferId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.HasOne(og => og.Governorate)
                .WithMany(g => g.OfferGovernorates)
                .HasForeignKey(og => og.GovernorateId)
                .OnDelete(DeleteBehavior.Restrict);

            // Composite index
            builder.HasIndex(og => new { og.OfferId, og.GovernorateId })
                .IsUnique();
        }
    }
}
