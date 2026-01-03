using MediatR;
using DealHub.Application.Dtos.Responses.Offers;
using DealHub.Application.Queries.Offers;
using DealHub.Domain.Common;
using DealHub.Domain.Entities;
using DealHub.Domain.Enums;
using Microsoft.AspNetCore.Identity;

namespace DealHub.Application.Features.Offers.Handlers
{
    public class GetOfferByIdQueryHandler : IRequestHandler<GetOfferByIdQuery, OfferDetailsDto?>
    {
        private readonly IGenericRepository<Offer> _offerRepository;
        private readonly IGenericRepository<OfferGovernorate> _offerGovernorateRepository;
        private readonly IGenericRepository<Category> _categoryRepository;
        private readonly IGenericRepository<Governorate> _governorateRepository;
        private readonly UserManager<ApplicationUser> _userManager;

        public GetOfferByIdQueryHandler(
            IGenericRepository<Offer> offerRepository,
            IGenericRepository<OfferGovernorate> offerGovernorateRepository,
            IGenericRepository<Category> categoryRepository,
            IGenericRepository<Governorate> governorateRepository,
            UserManager<ApplicationUser> userManager)
        {
            _offerRepository = offerRepository;
            _offerGovernorateRepository = offerGovernorateRepository;
            _categoryRepository = categoryRepository;
            _governorateRepository = governorateRepository;
            _userManager = userManager;
        }

        public async Task<OfferDetailsDto?> Handle(GetOfferByIdQuery request, CancellationToken cancellationToken)
        {
            // Find the offer
            var offers = await _offerRepository.FindAsync(o => o.Id == request.OfferId && !o.IsDeleted);
            var offer = offers?.FirstOrDefault();

            if (offer == null)
            {
                return null;
            }

            // Get category
            var categories = await _categoryRepository.FindAsync(c => c.Id == offer.CategoryId);
            var categoryName = categories?.FirstOrDefault()?.NameEn ?? "Unknown";

            // Get governorates
            var offerGovernorates = await _offerGovernorateRepository.FindAsync(og => og.OfferId == offer.Id);
            var governorateIds = offerGovernorates?.Select(og => og.GovernorateId).ToArray() ?? Array.Empty<int>();
            
            var allGovernorates = (await _governorateRepository.GetAllAsync()) ?? Enumerable.Empty<Governorate>();
            var governorateDict = allGovernorates.ToDictionary(g => g.Id, g => g.NameEn);
            var governorateNames = governorateIds
                .Select(id => governorateDict.TryGetValue(id, out var name) ? name : "Unknown")
                .ToArray();

            // Get creator name
            var createdByName = "Unknown";
            if (offer.CreatedByUserId.HasValue)
            {
                var user = await _userManager.FindByIdAsync(offer.CreatedByUserId.Value.ToString());
                if (user != null)
                {
                    createdByName = $"{user.FirstName} {user.LastName}".Trim();
                }
            }

            return new OfferDetailsDto
            {
                Id = offer.Id,
                Title = offer.Title,
                Description = offer.Description,
                OriginalPrice = offer.OriginalPrice,
                DiscountedPrice = offer.DiscountedPrice,
                DiscountPercentage = offer.DiscountPercentage,
                ImageUrls = offer.ImageUrls?.Split(',').ToArray() ?? Array.Empty<string>(),
                CategoryId = offer.CategoryId,
                CategoryName = categoryName,
                MerchantName = offer.MerchantName,
                MerchantContactInfo = offer.MerchantContactInfo,
                TermsAndConditions = offer.TermsAndConditions,
                ValidFrom = offer.ValidFrom,
                ValidUntil = offer.ValidUntil,
                CreatedAt = offer.CreatedAt,
                UpdatedAt = offer.UpdatedAt,
                CreatedByName = createdByName,
                UpdatedByUserId = offer.UpdatedByUserId,
                Status = offer.Status.ToString(),
                GovernorateIds = governorateIds,
                GovernorateNames = governorateNames
            };
        }
    }
}
