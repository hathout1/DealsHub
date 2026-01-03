using DealHub.Domain.Common;
using DealHub.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DealHub.Domain.Entities
{
    public class Offer : BaseEntity, IAuditableEntity, ISoftDeletable
    {
        public string Title { get; set; }
        public string Description { get; set; }
        public decimal OriginalPrice { get; set; }
        public decimal DiscountedPrice { get; set; }
        public int DiscountPercentage { get; set; }

        // Images (stored as JSON array)
        public string ImageUrls { get; set; }  // ["url1", "url2", "url3"]

        // Category
        public int CategoryId { get; set; }

        // Merchant Info
        public string MerchantName { get; set; }
        public string MerchantContactInfo { get; set; }
        public string TermsAndConditions { get; set; }

        // Validity
        public DateTime ValidFrom { get; set; }
        public DateTime ValidUntil { get; set; }

        // Status
        public OfferStatus Status { get; set; } = OfferStatus.PendingApproval;

        // Concurrency token
        public byte[] RowVersion { get; set; }

        // Navigation Properties
        public virtual Category Category { get; set; }
        public virtual ApplicationUser CreatedBy { get; set; }
        public virtual ICollection<OfferGovernorate> OfferGovernorates { get; set; }
        public virtual ICollection<OfferCity> OfferCities { get; set; }
        public virtual ICollection<DealHub> DealHubs { get; set; }
    }
}
