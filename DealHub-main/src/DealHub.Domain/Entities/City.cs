using DealHub.Domain.Common;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DealHub.Domain.Entities
{
    public class City : BaseEntity
    {
        public string NameAr { get; set; }
        public string NameEn { get; set; }
        public int GovernorateId { get; set; }

        // Navigation Properties
        public virtual Governorate Governorate { get; set; }
        public virtual ICollection<ApplicationUser> Users { get; set; }
        public virtual ICollection<DealHub> DealHubs { get; set; }
    }
}
