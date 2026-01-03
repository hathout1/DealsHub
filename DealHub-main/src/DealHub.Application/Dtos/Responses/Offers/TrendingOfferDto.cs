namespace DealHub.Application.Dtos.Responses.Offers
{
    public class TrendingOfferDto
    {
        public int Id { get; set; }
        public string Title { get; set; }
        public string Description { get; set; }
        public string Location { get; set; }
        public string Trend { get; set; }
        public int TrendValue { get; set; }
        public decimal OriginalPrice { get; set; }
        public decimal Price { get; set; }
        public int DiscountPercentage { get; set; }
        public string ImageUrl { get; set; }
        public int SpotsLeft { get; set; }
        public int TotalSpots { get; set; }
        
        // Active Hub Count (primary ranking factor)
        public int ActiveHubCount { get; set; }
        
        // Category info
        public int CategoryId { get; set; }
        public string CategoryName { get; set; }
        
        // Location info
        public int[] GovernorateIds { get; set; }
        public string[] GovernorateNames { get; set; }
        
        // Merchant info
        public string MerchantName { get; set; }
        
        // Validity
        public DateTime ValidFrom { get; set; }
        public DateTime ValidUntil { get; set; }
        public int DaysLeft { get; set; }
    }
}
