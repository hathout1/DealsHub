using MediatR;
using DealHub.Application.Dtos.Responses.Offers;

namespace DealHub.Application.Commands.Offers
{
    public class UpdateOfferCommand : IRequest<OfferDetailsDto>
    {
        public int OfferId { get; set; }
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
        public int UpdatedByUserId { get; set; }
        
        // Governorate IDs to update
        public int[] GovernorateIds { get; set; } = Array.Empty<int>();
    }
}
