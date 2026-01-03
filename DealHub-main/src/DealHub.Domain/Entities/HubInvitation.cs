using DealHub.Domain.Common;
using DealHub.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DealHub.Domain.Entities
{
    public class HubInvitation : BaseEntity
    {
        public int HubId { get; set; }
        public int InvitedByUserId { get; set; }
        public int InvitedUserId { get; set; }
        public string InvitationCode { get; set; }  // Unique code
        public string Message { get; set; }
        public InvitationStatus Status { get; set; } = InvitationStatus.Pending;
        public DateTime ExpiresAt { get; set; }
        public DateTime? RespondedAt { get; set; }

        // Navigation Properties
        public virtual DealHub Hub { get; set; }
        public virtual ApplicationUser InvitedBy { get; set; }
        public virtual ApplicationUser InvitedUser { get; set; }
    }
}
