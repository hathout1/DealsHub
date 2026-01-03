namespace DealHub.Application.Dtos.Responses.Offers
{
    public class OfferDetailsDto
    {
        public int Id { get; set; }
        public string Title { get; set; }
        public string Description { get; set; }
        public decimal OriginalPrice { get; set; }
        public decimal DiscountedPrice { get; set; }
        public int DiscountPercentage { get; set; }
        public string[] ImageUrls { get; set; }
        public int CategoryId { get; set; }
        public string CategoryName { get; set; }
        public string MerchantName { get; set; }
        public string MerchantContactInfo { get; set; }
        public string TermsAndConditions { get; set; }
        public DateTime ValidFrom { get; set; }
        public DateTime ValidUntil { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
        public string CreatedByName { get; set; }
        public int? UpdatedByUserId { get; set; }
        
        // Status info
        public string Status { get; set; }
        
        // Location info
        public int[] GovernorateIds { get; set; } = Array.Empty<int>();
        public string[] GovernorateNames { get; set; } = Array.Empty<string>();
        public int[] CityIds { get; set; } = Array.Empty<int>();
        public string[] CityNames { get; set; } = Array.Empty<string>();
    }
}
