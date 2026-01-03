using DealHub.Domain.Common;
using DealHub.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DealHub.Domain.Entities
{
    public class DealHub : BaseEntity, IAuditableEntity, ISoftDeletable
    {
        public int OfferId { get; set; }
        public string HubCode { get; set; }  // Unique 8-char code
        public string Title { get; set; }


        // Location
        public int GovernorateId { get; set; }
        public int? CityId { get; set; }

        // Participants
        public int MaxParticipants { get; set; }
        public int CurrentParticipants { get; set; } = 1;  // Creator counts

        // Status
        public HubStatus Status { get; set; } = HubStatus.Open;

        // Privacy
        public bool IsPrivate { get; set; } = false;

        // Meetup Details
        public string MeetupLocation { get; set; }
        public DateTime? MeetupDate { get; set; }
        public string Notes { get; set; }

        // Timestamps
        public DateTime? CompletedAt { get; set; }
        public DateTime? CancelledAt { get; set; }

            // Concurrency token
        public byte[] RowVersion { get; set; }

        // Navigation Properties
        public virtual Offer Offer { get; set; }
        public virtual ApplicationUser CreatedBy { get; set; }
        public virtual Governorate Governorate { get; set; }
        public virtual City City { get; set; }
        public virtual ICollection<HubParticipant> Participants { get; set; }
        public virtual ICollection<HubInvitation> Invitations { get; set; }
        public virtual ICollection<HubMessage> Messages { get; set; }
    }
}
