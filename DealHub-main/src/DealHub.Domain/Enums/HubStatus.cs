using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DealHub.Domain.Enums
{
    public enum HubStatus
    {
        Open = 1,        // Accepting participants
        InProgress = 2,  // Has some participants but not full
        Completed = 3,   // Deal completed (max reached or owner ended)
        Cancelled = 4    // Cancelled by owner or admin
    }
}
