using DealHub.Domain.Common;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DealHub.Domain.Entities
{
    public class Category : BaseEntity
    {
        public string NameAr { get; set; }
        public string NameEn { get; set; }
        public string IconUrl { get; set; }
        public bool IsActive { get; set; } = true;

        // Navigation Properties
        public virtual ICollection<Offer> Offers { get; set; }
    }
}
