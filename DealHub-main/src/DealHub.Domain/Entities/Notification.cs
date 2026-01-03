using DealHub.Domain.Common;
using DealHub.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DealHub.Domain.Entities
{
    public class Notification : BaseEntity
    {
        public int UserId { get; set; }
        public string Title { get; set; }
        public string Message { get; set; }
        public NotificationType Type { get; set; }

        // Related Entity
        public string RelatedEntityType { get; set; }  // "Hub", "Offer", "Invitation"
        public int? RelatedEntityId { get; set; }
        public string ActionUrl { get; set; }

        // Status
        public bool IsRead { get; set; } = false;
        public DateTime? ReadAt { get; set; }

        // Navigation Properties
        public virtual ApplicationUser User { get; set; }
    }
}
