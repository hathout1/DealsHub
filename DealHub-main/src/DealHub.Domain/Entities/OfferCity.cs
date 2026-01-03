using DealHub.Domain.Common;

namespace DealHub.Domain.Entities
{
    public class OfferCity : BaseEntity
    {
        public int OfferId { get; set; }
        public int CityId { get; set; }

        // Navigation Properties
        public virtual Offer Offer { get; set; }
        public virtual City City { get; set; }
    }
}
