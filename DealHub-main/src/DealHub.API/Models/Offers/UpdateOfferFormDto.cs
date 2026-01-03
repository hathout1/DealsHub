using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;

namespace DealHub.API.Models.Offers
{
    public class UpdateOfferFormDto
    {
        public string Title { get; set; }
        public string Description { get; set; }
        public decimal OriginalPrice { get; set; }
        public decimal DiscountedPrice { get; set; }
        public int CategoryId { get; set; }
        public string MerchantName { get; set; }
        public string MerchantContactInfo { get; set; }
        public string TermsAndConditions { get; set; }
        public DateTime ValidFrom { get; set; }
        public DateTime ValidUntil { get; set; }
        public List<IFormFile> Files { get; set; } = new List<IFormFile>();
        public string[] ExistingImageUrls { get; set; } = Array.Empty<string>();

        // Location Information
        public int[] GovernorateIds { get; set; } = Array.Empty<int>();
    }
}
