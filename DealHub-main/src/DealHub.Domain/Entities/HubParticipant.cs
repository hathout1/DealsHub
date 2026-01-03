using DealHub.Domain.Common;
using DealHub.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DealHub.Domain.Entities
{
    public class HubParticipant : BaseEntity
    {
        public int HubId { get; set; }
        public int UserId { get; set; }
        public bool IsOwner { get; set; } = false;
        public ParticipantStatus Status { get; set; } = ParticipantStatus.Active;
        public DateTime? JoinedAt { get; set; }  // Null when pending approval
        public DateTime? LeftAt { get; set; }
        public DateTime? ApprovedAt { get; set; }  // When owner approved the request
        public DateTime? RejectedAt { get; set; }  // When owner rejected the request

        // Navigation Properties
        public virtual DealHub Hub { get; set; }
        public virtual ApplicationUser User { get; set; }
    }
}
