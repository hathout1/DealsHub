using DealHub.Domain.Common;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DealHub.Domain.Entities
{
    public class Governorate : BaseEntity
    {
        public string NameAr { get; set; }
        public string NameEn { get; set; }
        public string Code { get; set; }  // e.g., "CAI" for Cairo

        // Navigation Properties
        public virtual ICollection<City> Cities { get; set; }
        public virtual ICollection<ApplicationUser> Users { get; set; }
        public virtual ICollection<DealHub> DealHubs { get; set; }
        public virtual ICollection<OfferGovernorate> OfferGovernorates { get; set; }
    }
}
