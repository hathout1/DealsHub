using DealHub.Domain.Common;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DealHub.Domain.Entities
{
    public class UserPreference : BaseEntity
    {
        public int UserId { get; set; }

        // Notification Preferences
        public bool EmailNotifications { get; set; } = true;
        public bool PushNotifications { get; set; } = true;
        public bool SmsNotifications { get; set; } = false;

        // Hub Preferences
        public bool AutoJoinRecommendedHubs { get; set; } = false;
        public int? PreferredMaxDistance { get; set; }  // in KM

        // Privacy (Premium Feature)
        public bool ShowProfileToOthers { get; set; } = true;  // Only for Premium users
        public bool ShowPhoneNumber { get; set; } = false;
        public bool AllowDirectMessages { get; set; } = true;

        // Navigation Properties
        public virtual ApplicationUser User { get; set; }
    }
}
