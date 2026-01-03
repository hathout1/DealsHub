using DealHub.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DealHub.Infrastructure.Data.Configurations
{
    public class HubMessageConfiguration : IEntityTypeConfiguration<HubMessage>
    {
        public void Configure(EntityTypeBuilder<HubMessage> builder)
        {
            builder.ToTable("HubMessages");

            builder.HasKey(m => m.Id);

            // Indexes
            builder.HasIndex(m => m.HubId);
            builder.HasIndex(m => m.SentAt);

            // Relationships
            builder.HasOne(m => m.Hub)
                   .WithMany(h => h.Messages)
                   .HasForeignKey(m => m.HubId)
                   .OnDelete(DeleteBehavior.Cascade);

            builder.HasOne(m => m.User)
                   .WithMany(u => u.Messages)
                   .HasForeignKey(m => m.UserId)
                   .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
