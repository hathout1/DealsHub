using DealHub.Domain.Common;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DealHub.Domain.Entities
{
    public class AuditLog : BaseEntity
    {
        public int? UserId { get; set; }
        public string Action { get; set; }  // "Create", "Update", "Delete"
        public string EntityType { get; set; }  // "Offer", "Hub", "User"
        public int? EntityId { get; set; }
        public string Changes { get; set; }  // JSON of old/new values
        public string IpAddress { get; set; }
        public string UserAgent { get; set; }
        public DateTime Timestamp { get; set; } = DateTime.UtcNow;

        // Navigation Properties
        public virtual ApplicationUser User { get; set; }
    }
}
