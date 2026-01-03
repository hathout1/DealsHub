using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DealHub.Domain.Enums
{
    public enum OfferStatus
    {
        PendingApproval = 0, // Newly created, waiting for admin review
        Active = 1,          // Approved and visible to users
        Inactive = 2,        // Deactivated by owner or admin
        Expired = 3,         // Past expiration date
        Rejected = 4         // Rejected by admin
    }
}
