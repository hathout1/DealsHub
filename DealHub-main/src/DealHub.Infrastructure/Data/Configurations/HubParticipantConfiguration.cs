using DealHub.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DealHub.Infrastructure.Data.Configurations
{
    public class HubParticipantConfiguration : IEntityTypeConfiguration<HubParticipant>
    {
        public void Configure(EntityTypeBuilder<HubParticipant> builder)
        {
            builder.ToTable("HubParticipants");

            builder.HasKey(hp => hp.Id);

            builder.Property(hp => hp.Status)
                .HasConversion<int>();

            // Indexes
            builder.HasIndex(hp => hp.HubId);
            builder.HasIndex(hp => hp.UserId);
            builder.HasIndex(hp => new { hp.HubId, hp.UserId }).IsUnique();

            // Relationships
            builder.HasOne(hp => hp.Hub)
                .WithMany(h => h.Participants)
                .HasForeignKey(hp => hp.HubId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.HasOne(hp => hp.User)
                .WithMany(u => u.HubParticipations)
                .HasForeignKey(hp => hp.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
