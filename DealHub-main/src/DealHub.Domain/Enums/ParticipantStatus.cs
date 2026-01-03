using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DealHub.Domain.Enums
{
    public enum ParticipantStatus
    {
        Pending = 0,   // Waiting for owner approval (private hubs)
        Active = 1,    // Full participant - can send messages
        Left = 2,      // User left voluntarily
        Removed = 3,   // Kicked by owner
        Rejected = 4   // Owner rejected join request
    }
}
