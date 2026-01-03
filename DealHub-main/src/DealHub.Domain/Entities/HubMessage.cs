using DealHub.Domain.Common;
using DealHub.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DealHub.Domain.Entities
{
    public class HubMessage : BaseEntity, ISoftDeletable
    {
        public int HubId { get; set; }
        public int UserId { get; set; }
        public string MessageText { get; set; }
        public MessageType MessageType { get; set; } = MessageType.Text;
        public string AttachmentUrl { get; set; }
        public DateTime SentAt { get; set; } = DateTime.UtcNow;
        public DateTime? EditedAt { get; set; }

        // Navigation Properties
        public virtual DealHub Hub { get; set; }
        public virtual ApplicationUser User { get; set; }
    }
}
