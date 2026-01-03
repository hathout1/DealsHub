using Microsoft.AspNetCore.Identity;
using DealHub.Domain.Enums;
using System;
using System.Collections.Generic;

namespace DealHub.Domain.Entities
{
    // Consolidated Identity user used across the app
    public class ApplicationUser : IdentityUser<int>
    {
        // Additional Basic Info
        public string FirstName { get; set; }
        public string LastName { get; set; }
        public string ProfileImageUrl { get; set; }

        // Preferences
        public Gender Gender { get; set; }
        public ClothingSize? PreferredClothingSize { get; set; }

        // Location
        public int? GovernorateId { get; set; }
        public int? CityId { get; set; }
        public virtual Governorate Governorate { get; set; }
        public virtual City City { get; set; }

        // Status & Subscription
        public UserStatus Status { get; set; } = UserStatus.Active;
        public SubscriptionTier SubscriptionTier { get; set; } = SubscriptionTier.Free;
        public DateTime? SubscriptionExpiresAt { get; set; }

        // Suspension metadata
        public string SuspensionReason { get; set; } = string.Empty;
        public DateTime? SuspendedAt { get; set; }

        // Google OAuth fields
        public string? GoogleId { get; set; }
        public string? PictureUrl { get; set; }
        public bool IsGoogleAccount { get; set; } = false;
        public DateTime? LastLoginAt { get; set; }

        // Audit fields
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }

        // Rate Limiting - Track when user last created offer/hub
        public DateTime? LastOfferCreatedAt { get; set; }
        public DateTime? LastHubCreatedAt { get; set; }

        // Navigation Properties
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
