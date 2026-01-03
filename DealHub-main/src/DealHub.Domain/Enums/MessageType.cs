using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DealHub.Domain.Enums
{
    public enum MessageType
    {
        Text = 1,
        Image = 2,
        File = 3,
        System = 4  // System messages (user joined, left, etc.)
    }
}
