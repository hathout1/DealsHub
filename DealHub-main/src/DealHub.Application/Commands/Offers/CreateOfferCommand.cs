using MediatR;
using DealHub.Application.Dtos.Responses.Offers;

namespace DealHub.Application.Commands.Offers
{
    public class CreateOfferCommand : IRequest<OfferDetailsDto>
    {
        public string Title { get; set; }
        public string Description { get; set; }
        public decimal OriginalPrice { get; set; }
        public decimal DiscountedPrice { get; set; }
        public string[] ImageUrls { get; set; } = Array.Empty<string>();
        public int CategoryId { get; set; }
        public string MerchantName { get; set; }
        public string MerchantContactInfo { get; set; }
        public string TermsAndConditions { get; set; }
        public DateTime ValidFrom { get; set; }
        public DateTime ValidUntil { get; set; }
        public int UserId { get; set; } // From token
        
        // Location Information
        public int[] GovernorateIds { get; set; } = Array.Empty<int>();
        public int[] CityIds { get; set; } = Array.Empty<int>();
    }

}
