using MediatR;
using DealHub.Application.Commands.Offers;
using DealHub.Application.Dtos.Responses.Offers;
using DealHub.Domain.Entities;
using DealHub.Domain.Common;
using DealHub.Domain.Enums;
using DealHub.Application.Interfaces.Services;

namespace DealHub.Application.Features.Offers.Handlers
{
    public class UpdateOfferCommandHandler : IRequestHandler<UpdateOfferCommand, OfferDetailsDto>
    {
        private readonly IGenericRepository<Offer> _offerRepository;
        private readonly IGenericRepository<OfferGovernorate> _offerGovernorateRepository;
        private readonly IGenericRepository<Category> _categoryRepository;
        private readonly IGenericRepository<Governorate> _governorateRepository;
        private readonly IUnitOfWork _unitOfWork;
        private readonly IUserStatusGuard _userStatusGuard;

        public UpdateOfferCommandHandler(
            IGenericRepository<Offer> offerRepository,
            IGenericRepository<OfferGovernorate> offerGovernorateRepository,
            IGenericRepository<Category> categoryRepository,
            IGenericRepository<Governorate> governorateRepository,
            IUnitOfWork unitOfWork,
            IUserStatusGuard userStatusGuard)
        {
            _offerRepository = offerRepository;
            _offerGovernorateRepository = offerGovernorateRepository;
            _categoryRepository = categoryRepository;
            _governorateRepository = governorateRepository;
            _unitOfWork = unitOfWork;
            _userStatusGuard = userStatusGuard;
        }

        public async Task<OfferDetailsDto> Handle(UpdateOfferCommand request, CancellationToken cancellationToken)
        {
            await _userStatusGuard.EnsureActiveUser(request.UpdatedByUserId);

            // Find the offer
            var offers = await _offerRepository.FindAsync(o => o.Id == request.OfferId && !o.IsDeleted);
            var offer = offers.FirstOrDefault();

            if (offer == null)
            {
                throw new KeyNotFoundException($"Offer with ID {request.OfferId} not found");
            }

            // Verify ownership
            if (offer.CreatedByUserId != request.UpdatedByUserId)
            {
                throw new UnauthorizedAccessException("You can only update your own offers");
            }

            // Check if content has changed significantly (requires re-approval)
            var contentChanged = offer.Title != request.Title ||
                                 offer.Description != request.Description ||
                                 offer.OriginalPrice != request.OriginalPrice ||
                                 offer.DiscountedPrice != request.DiscountedPrice ||
                                 offer.CategoryId != request.CategoryId;

            // Update fields
            var imageUrls = request.ImageUrls ?? Array.Empty<string>();
            offer.Title = request.Title;
            offer.Description = request.Description;
            offer.OriginalPrice = request.OriginalPrice;
            offer.DiscountedPrice = request.DiscountedPrice;
            offer.DiscountPercentage = request.OriginalPrice > 0 
                ? (int)Math.Round(((request.OriginalPrice - request.DiscountedPrice) / request.OriginalPrice) * 100m)
                : 0;
            offer.ImageUrls = string.Join(",", imageUrls);
            offer.CategoryId = request.CategoryId;
            offer.MerchantName = request.MerchantName;
            offer.MerchantContactInfo = request.MerchantContactInfo;
            offer.TermsAndConditions = request.TermsAndConditions;
            offer.ValidFrom = request.ValidFrom;
            offer.ValidUntil = request.ValidUntil;
            offer.UpdatedByUserId = request.UpdatedByUserId;
            offer.UpdatedAt = DateTime.UtcNow;

            // If significant content changed, reset to PendingApproval
            if (contentChanged && offer.Status == OfferStatus.Active)
            {
                offer.Status = OfferStatus.PendingApproval;
            }

            _offerRepository.Update(offer);

            // Update governorate associations if provided
            if (request.GovernorateIds != null && request.GovernorateIds.Length > 0)
            {
                // Remove existing associations
                var existingGovernorates = await _offerGovernorateRepository.FindAsync(og => og.OfferId == offer.Id);
                foreach (var existing in existingGovernorates)
                {
                    _offerGovernorateRepository.Remove(existing);
                }

                // Add new associations
                foreach (var governorateId in request.GovernorateIds)
                {
                    var offerGovernorate = new OfferGovernorate
                    {
                        OfferId = offer.Id,
                        GovernorateId = governorateId
                    };
                    await _offerGovernorateRepository.AddAsync(offerGovernorate);
                }
            }

            // Save all changes
            await _unitOfWork.SaveChangesAsync();

            // Get category name
            var categories = await _categoryRepository.FindAsync(c => c.Id == offer.CategoryId);
            var categoryName = categories.FirstOrDefault()?.NameEn ?? "Unknown";

            // Get governorate info
            var offerGovernorates = await _offerGovernorateRepository.FindAsync(og => og.OfferId == offer.Id);
            var governorateIds = offerGovernorates.Select(og => og.GovernorateId).ToArray();
            var allGovernorates = await _governorateRepository.GetAllAsync();
            var governorateDict = allGovernorates.ToDictionary(g => g.Id, g => g.NameEn);
            var governorateNames = governorateIds
                .Select(id => governorateDict.TryGetValue(id, out var name) ? name : "Unknown")
                .ToArray();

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
                CreatedByName = "Owner",
                UpdatedByUserId = offer.UpdatedByUserId,
                Status = offer.Status.ToString(),
                GovernorateIds = governorateIds,
                GovernorateNames = governorateNames
            };
        }
    }
}
