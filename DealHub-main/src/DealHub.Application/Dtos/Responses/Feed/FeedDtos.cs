namespace DealHub.Application.Dtos.Responses.Feed
{
    /// <summary>
    /// Offer DTO for the public feed (guests).
    /// Contains limited information - no creator details, no hub access.
    /// </summary>
    public class FeedOfferDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string ThumbnailUrl { get; set; } = string.Empty;
        
        // Pricing
        public decimal OriginalPrice { get; set; }
        public decimal DiscountedPrice { get; set; }
        public int DiscountPercentage { get; set; }
        
        // Category
        public int CategoryId { get; set; }
        public string CategoryName { get; set; } = string.Empty;
        
        // Location (primary governorate)
        public string Location { get; set; } = string.Empty;
        
        // Merchant (store name only, no contact)
        public string MerchantName { get; set; } = string.Empty;
        
        // Validity
        public DateTime ExpiresAt { get; set; }
        public int DaysLeft { get; set; }
        public bool IsExpiringSoon { get; set; } // < 3 days
        
        // Popularity metrics (for trending)
        public int HubCount { get; set; }           // How many hubs discussing this
        public int TotalParticipants { get; set; }  // Total users across all hubs
        public double TrendingScore { get; set; }   // Calculated score for ranking
        
        // Timestamps
        public DateTime CreatedAt { get; set; }
    }

    /// <summary>
    /// Detailed offer view for guests (still limited info).
    /// </summary>
    public class FeedOfferDetailDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string[] ImageUrls { get; set; } = Array.Empty<string>();
        
        // Pricing
        public decimal OriginalPrice { get; set; }
        public decimal DiscountedPrice { get; set; }
        public int DiscountPercentage { get; set; }
        
        // Category
        public int CategoryId { get; set; }
        public string CategoryName { get; set; } = string.Empty;
        
        // Location
        public int[] GovernorateIds { get; set; } = Array.Empty<int>();
        public string[] GovernorateNames { get; set; } = Array.Empty<string>();
        
        // Merchant
        public string MerchantName { get; set; } = string.Empty;
        public string? TermsAndConditions { get; set; }
        
        // Validity
        public DateTime ValidFrom { get; set; }
        public DateTime ValidUntil { get; set; }
        public int DaysLeft { get; set; }
        
        // Stats (read-only for guests)
        public int ActiveHubCount { get; set; }
        public int TotalParticipants { get; set; }
        
        // Call to action
        public string CallToAction { get; set; } = "Login to join a hub and save money!";
    }

    /// <summary>
    /// Category for feed filtering.
    /// </summary>
    public class FeedCategoryDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? IconUrl { get; set; }
        public int OfferCount { get; set; } // Active offers in this category
    }

    /// <summary>
    /// Governorate for feed filtering.
    /// </summary>
    public class FeedGovernorateDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public int OfferCount { get; set; } // Active offers in this governorate
    }
}
