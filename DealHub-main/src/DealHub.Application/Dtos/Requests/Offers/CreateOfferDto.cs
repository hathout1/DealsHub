using System.ComponentModel.DataAnnotations;

namespace DealHub.Application.Dtos.Requests.Offers
{
    public class CreateOfferDto
    {
        [Required]
        [StringLength(200)]
        public string Title { get; set; }

        [Required]
        [StringLength(2000)]
        public string Description { get; set; }

        [Required]
        [Range(0.01, double.MaxValue)]
        public decimal OriginalPrice { get; set; }

        [Required]
        [Range(0.01, double.MaxValue)]
        public decimal DiscountedPrice { get; set; }

        // Images as array of base64 or URLs
        public string[] ImageUrls { get; set; } = Array.Empty<string>();

        [Required]
        public int CategoryId { get; set; }

        [StringLength(200)]
        public string MerchantName { get; set; }

        [StringLength(300)]
        public string MerchantContactInfo { get; set; }

        [StringLength(500)]
        public string TermsAndConditions { get; set; }

        [Required]
        public DateTime ValidFrom { get; set; }

        [Required]
        public DateTime ValidUntil { get; set; }

        // Location Information
        public int[] GovernorateIds { get; set; } = Array.Empty<int>();

        /// <summary>
        /// City IDs where the offer is available
        /// </summary>
        public int[] CityIds { get; set; } = Array.Empty<int>();
    }
}
