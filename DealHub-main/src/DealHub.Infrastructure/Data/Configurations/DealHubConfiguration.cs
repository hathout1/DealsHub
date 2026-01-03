using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Hub = DealHub.Domain.Entities.DealHub;

namespace DealHub.Infrastructure.Data.Configurations
{
    public class DealHubConfiguration : IEntityTypeConfiguration<Hub>
    {
        public void Configure(EntityTypeBuilder<Hub> builder)
        {
            builder.ToTable("DealHubs");

            builder.HasKey(h => h.Id);

            builder.Property(h => h.HubCode)
                .IsRequired()
                .HasMaxLength(8);

            builder.Property(h => h.Title)
                .IsRequired()
                .HasMaxLength(100);

            builder.Property(h => h.Notes)
                .HasMaxLength(500);

            builder.Property(h => h.MaxParticipants)
                .HasDefaultValue(50);

            builder.Property(h => h.Status)
                .HasConversion<int>();

            builder.Property(h => h.RowVersion)
                .IsRowVersion();

            // Indexes
            builder.HasIndex(h => h.HubCode).IsUnique();
            builder.HasIndex(h => h.Status);
            builder.HasIndex(h => h.CreatedAt);
            builder.HasIndex(h => h.OfferId);
            builder.HasIndex(h => h.GovernorateId);
            builder.HasIndex(h => h.CityId);

            // Relationships
            builder.HasOne(h => h.Offer)
                .WithMany(o => o.DealHubs)
                .HasForeignKey(h => h.OfferId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(h => h.Governorate)
                .WithMany(g => g.DealHubs)
                .HasForeignKey(h => h.GovernorateId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(h => h.City)
                .WithMany(c => c.DealHubs)
                .HasForeignKey(h => h.CityId)
                .IsRequired(false)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(h => h.CreatedBy)
                .WithMany(u => u.CreatedHubs)
                .HasForeignKey(h => h.CreatedByUserId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasMany(h => h.Participants)
                .WithOne(p => p.Hub)
                .HasForeignKey(p => p.HubId);

            builder.HasMany(h => h.Invitations)
                .WithOne(i => i.Hub)
                .HasForeignKey(i => i.HubId);

            builder.HasMany(h => h.Messages)
                .WithOne(m => m.Hub)
                .HasForeignKey(m => m.HubId);
        }
    }
}
