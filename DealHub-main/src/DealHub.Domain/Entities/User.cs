using DealHub.Domain.Common;
using DealHub.Domain.Enums;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;

namespace DealHub.Domain.Entities
{
    // Base Domain User entity - clean from ASP.NET Identity dependencies
    // The Infrastructure layer will map this to ApplicationUser (IdentityUser<int>)
    [NotMapped]
    public class User : BaseEntity, IAuditableEntity, ISoftDeletable
    {
        // Identity properties that will be mapped to ASP.NET Identity
        public string Email { get; set; }
        public string PasswordHash { get; set; }
        public string PhoneNumber { get; set; }
        public bool EmailConfirmed { get; set; } = false;

        // Additional Basic Info
        public string FirstName { get; set; }
        public string LastName { get; set; }
        public string ProfileImageUrl { get; set; }
        public string UserName { get; set; } // Required by Identity

        // Preferences
        public Gender Gender { get; set; }
        public ClothingSize? PreferredClothingSize { get; set; }

        // Location
        public int GovernorateId { get; set; }
        public int CityId { get; set; }

        // Role & Status
        public int RoleId { get; set; }
        public UserStatus Status { get; set; } = UserStatus.Active;

        // Subscription (Premium Feature)
        public SubscriptionTier SubscriptionTier { get; set; } = SubscriptionTier.Free;
        public DateTime? SubscriptionExpiresAt { get; set; }

        // Email Verification
        public string EmailVerificationToken { get; set; }

        // Password Reset
        public string PasswordResetToken { get; set; }
        public DateTime? PasswordResetExpires { get; set; }

        // Google OAuth fields
        public string? GoogleId { get; set; }
        public string? PictureUrl { get; set; }
        public bool IsGoogleAccount { get; set; } = false;
        public DateTime? LastLoginAt { get; set; }

        // Audit (inherited from BaseEntity and IAuditableEntity)
        // CreatedAt, UpdatedAt inherited from BaseEntity

        // Soft Delete (inherited from ISoftDeletable)
        // IsDeleted, DeletedAt, DeletedByUserId inherited from both

        // Navigation Properties
        public virtual Role Role { get; set; }
        public virtual Governorate Governorate { get; set; }
        public virtual City City { get; set; }
        public virtual UserPreference UserPreference { get; set; }
        public virtual ICollection<DealHub> CreatedHubs { get; set; }
        public virtual ICollection<HubParticipant> HubParticipations { get; set; }
        public virtual ICollection<HubInvitation> SentInvitations { get; set; }
        public virtual ICollection<HubInvitation> ReceivedInvitations { get; set; }
        public virtual ICollection<HubMessage> Messages { get; set; }
        public virtual ICollection<Notification> Notifications { get; set; }
        public virtual ICollection<Subscription> Subscriptions { get; set; }
    }
}
