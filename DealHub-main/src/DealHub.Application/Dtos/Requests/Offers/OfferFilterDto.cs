namespace DealHub.Application.Dtos.Requests.Offers
{
    public class OfferFilterDto
    {
        /// <summary>
        /// Search in title, description, merchant name
        /// </summary>
        public string? SearchTerm { get; set; }
        
        public int? CategoryId { get; set; }
        public int? GovernorateId { get; set; }
        public int? CityId { get; set; }
        
        /// <summary>
        /// Minimum discount percentage (0-100)
        /// </summary>
        public decimal? MinDiscount { get; set; }
        
        /// <summary>
        /// Maximum discount percentage (0-100)
        /// </summary>
        public decimal? MaxDiscount { get; set; }
        
        /// <summary>
        /// Minimum discounted price
        /// </summary>
        public decimal? MinPrice { get; set; }
        
        /// <summary>
        /// Maximum discounted price
        /// </summary>
        public decimal? MaxPrice { get; set; }
        
        /// <summary>
        /// Filter by active (not expired) offers
        /// </summary>
        public bool? IsActive { get; set; } = true;
        
        /// <summary>
        /// Only show offers that have at least one active hub
        /// </summary>
        public bool? HasActiveHub { get; set; }
        
        /// <summary>
        /// Filter offers created after this date
        /// </summary>
        public DateTime? CreatedAfter { get; set; }
        
        /// <summary>
        /// Filter offers created before this date
        /// </summary>
        public DateTime? CreatedBefore { get; set; }
        
        /// <summary>
        /// Filter offers expiring within N days
        /// </summary>
        public int? ExpiringWithinDays { get; set; }
        
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 10;
        
        /// <summary>
        /// Sort options: CreatedAt, Discount, Price, Expiring, Popular
        /// </summary>
        public string SortBy { get; set; } = "CreatedAt";
        
        /// <summary>
        /// Sort direction: asc, desc
        /// </summary>
        public string SortDirection { get; set; } = "desc";
    }
}
