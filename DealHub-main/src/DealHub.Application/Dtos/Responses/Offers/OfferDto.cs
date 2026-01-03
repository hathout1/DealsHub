namespace DealHub.Application.Dtos.Responses.Offers
{
    public class OfferDto
    {
        public int Id { get; set; }
        public string Title { get; set; }
        public string Description { get; set; }
        public decimal OriginalPrice { get; set; }
        public decimal DiscountedPrice { get; set; }
        public int DiscountPercentage { get; set; }
        public string[] ImageUrls { get; set; }
        public string CategoryName { get; set; }
        public int CategoryId { get; set; }
        public string MerchantName { get; set; }
        public DateTime ValidFrom { get; set; }
        public DateTime ValidUntil { get; set; }
        public DateTime CreatedAt { get; set; }
        public string CreatedByName { get; set; }
        
        // Status (for my-offers endpoint)
        public string Status { get; set; }
        
        // Location Information
        public int[] GovernorateIds { get; set; } = Array.Empty<int>();
        public string[] GovernorateNames { get; set; } = Array.Empty<string>();
    }
}
