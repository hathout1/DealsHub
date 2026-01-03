using DealHub.Domain.Common;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DealHub.Domain.Entities
{
    public class OfferGovernorate : BaseEntity
    {
        public int OfferId { get; set; }
        public int GovernorateId { get; set; }

        // Navigation Properties
        public virtual Offer Offer { get; set; }
        public virtual Governorate Governorate { get; set; }
    }
}
