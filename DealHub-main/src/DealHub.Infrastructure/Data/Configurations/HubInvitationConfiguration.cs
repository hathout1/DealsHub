using DealHub.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Hub = DealHub.Domain.Entities.DealHub;

namespace DealHub.Infrastructure.Data.Configurations
{
    public class HubInvitationConfiguration : IEntityTypeConfiguration<HubInvitation>
    {
        public void Configure(EntityTypeBuilder<HubInvitation> builder)
        {
            builder.ToTable("HubInvitations");

            builder.HasKey(hi => hi.Id);

            builder.Property(hi => hi.InvitationCode)
                .IsRequired()
                .HasMaxLength(50);

            builder.Property(hi => hi.Message)
                .HasMaxLength(500);

            builder.Property(hi => hi.Status)
                .HasConversion<int>();

            // Indexes
            builder.HasIndex(hi => hi.InvitationCode).IsUnique();
            builder.HasIndex(hi => hi.InvitedUserId);
            builder.HasIndex(hi => hi.ExpiresAt);

            // Relationships
            builder.HasOne(hi => hi.Hub)
                .WithMany(h => h.Invitations)
                .HasForeignKey(hi => hi.HubId);

            builder.HasOne(hi => hi.InvitedBy)
                .WithMany(u => u.SentInvitations)
                .HasForeignKey(hi => hi.InvitedByUserId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(hi => hi.InvitedUser)
                .WithMany(u => u.ReceivedInvitations)
                .HasForeignKey(hi => hi.InvitedUserId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}
