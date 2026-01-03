using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DealHub.Domain.Enums
{
    public enum RoleType
    {
        Admin = 1,
        User = 2,
        Premium = 3  // ⭐ NEW: Can view other users' profiles
    }
}
