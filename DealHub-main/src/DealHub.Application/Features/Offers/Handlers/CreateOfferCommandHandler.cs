using MediatR;
using DealHub.Application.Commands.Offers;
using DealHub.Application.Dtos.Responses.Offers;
using DealHub.Domain.Entities;
using DealHub.Domain.Common;
using DealHub.Domain.Enums;
using Microsoft.AspNetCore.Identity;
using DealHub.Application.Interfaces.Services;

namespace DealHub.Application.Features.Offers.Handlers
{
    public class CreateOfferCommandHandler : IRequestHandler<CreateOfferCommand, OfferDetailsDto>
    {
        private readonly IGenericRepository<Offer> _offerRepository;
        private readonly IGenericRepository<OfferGovernorate> _offerGovernorateRepository;
        private readonly IGenericRepository<OfferCity> _offerCityRepository;
        private readonly IGenericRepository<Category> _categoryRepository;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IUnitOfWork _unitOfWork;
        private readonly IUserStatusGuard _userStatusGuard;

        // Rate limit: 72 hours between offer creations (free users)
        private static readonly TimeSpan OfferCreationCooldown = TimeSpan.FromHours(72);

        public CreateOfferCommandHandler(
            IGenericRepository<Offer> offerRepository,
            IGenericRepository<OfferGovernorate> offerGovernorateRepository,
            IGenericRepository<OfferCity> offerCityRepository,
            IGenericRepository<Category> categoryRepository,
            UserManager<ApplicationUser> userManager,
            IUnitOfWork unitOfWork,
            IUserStatusGuard userStatusGuard)
        {
            _offerRepository = offerRepository;
            _offerGovernorateRepository = offerGovernorateRepository;
            _offerCityRepository = offerCityRepository;
            _categoryRepository = categoryRepository;
            _userManager = userManager;
            _unitOfWork = unitOfWork;
            _userStatusGuard = userStatusGuard;
        }

        public async Task<OfferDetailsDto> Handle(CreateOfferCommand request, CancellationToken cancellationToken)
        {
            // Ensure user is active and get user for rate limiting check
            var user = await _userStatusGuard.EnsureActiveUser(request.UserId);

            // Check if user is admin (admins bypass rate limit)
            var isAdmin = await _userManager.IsInRoleAsync(user, "Admin");

            // Check rate limit (skip for admin and premium users)
            if (!isAdmin && !IsPremiumUser(user) && user.LastOfferCreatedAt.HasValue)
            {
                var timeSinceLastOffer = DateTime.UtcNow - user.LastOfferCreatedAt.Value;
                if (timeSinceLastOffer < OfferCreationCooldown)
                {
                    var remainingTime = OfferCreationCooldown - timeSinceLastOffer;
                    throw new InvalidOperationException(
                        $"You can only create one offer every 72 hours. Please wait {remainingTime.Days} days, {remainingTime.Hours} hours and {remainingTime.Minutes} minutes.");
                }
            }

            var offer = new Offer
            {
                Title = request.Title,
                Description = request.Description,
                OriginalPrice = request.OriginalPrice,
                DiscountedPrice = request.DiscountedPrice,
                DiscountPercentage = (int)System.Math.Round(((request.OriginalPrice - request.DiscountedPrice) / request.OriginalPrice) * 100m),
                ImageUrls = string.Join(",", request.ImageUrls),
                CategoryId = request.CategoryId,
                MerchantName = request.MerchantName,
                MerchantContactInfo = request.MerchantContactInfo,
                TermsAndConditions = request.TermsAndConditions,
                ValidFrom = request.ValidFrom,
                ValidUntil = request.ValidUntil,
                CreatedByUserId = request.UserId,
                Status = OfferStatus.PendingApproval // New offers require admin approval
            };

            await _offerRepository.AddAsync(offer);
            await _unitOfWork.SaveChangesAsync(); // Save to get the offer ID

            // Add governorate associations
            if (request.GovernorateIds != null && request.GovernorateIds.Length > 0)
            {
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

            // Add city associations
            if (request.CityIds != null && request.CityIds.Length > 0)
            {
                foreach (var cityId in request.CityIds)
                {
                    var offerCity = new OfferCity
                    {
                        OfferId = offer.Id,
                        CityId = cityId
                    };
                    await _offerCityRepository.AddAsync(offerCity);
                }
            }

            // Save location associations
            if ((request.GovernorateIds != null && request.GovernorateIds.Length > 0) ||
                (request.CityIds != null && request.CityIds.Length > 0))
            {
                await _unitOfWork.SaveChangesAsync();
            }

            // Update user's last offer creation time
            user.LastOfferCreatedAt = DateTime.UtcNow;
            await _userManager.UpdateAsync(user);

            // Get category name
            var category = await _categoryRepository.GetByIdAsync(offer.CategoryId);
            var categoryName = category?.NameEn ?? "Unknown";

            return new OfferDetailsDto
            {
                Id = offer.Id,
                Title = offer.Title,
                Description = offer.Description,
                OriginalPrice = offer.OriginalPrice,
                DiscountedPrice = offer.DiscountedPrice,
                DiscountPercentage = offer.DiscountPercentage,
                ImageUrls = offer.ImageUrls.Split(',').ToArray(),
                CategoryId = offer.CategoryId,
                CategoryName = categoryName,
                MerchantName = offer.MerchantName,
                MerchantContactInfo = offer.MerchantContactInfo,
                TermsAndConditions = offer.TermsAndConditions,
                ValidFrom = offer.ValidFrom,
                ValidUntil = offer.ValidUntil,
                CreatedAt = offer.CreatedAt,
                CreatedByName = $"{user.FirstName} {user.LastName}",
                GovernorateIds = request.GovernorateIds ?? Array.Empty<int>(),
                CityIds = request.CityIds ?? Array.Empty<int>()
            };
        }

        /// <summary>
        /// Check if user is a premium subscriber (placeholder - always returns false for now)
        /// </summary>
        private bool IsPremiumUser(ApplicationUser user)
        {
            // Premium feature placeholder - will be implemented later
            // For now, check subscription tier but always return false
            return user.SubscriptionTier != SubscriptionTier.Free && 
                   user.SubscriptionExpiresAt.HasValue && 
                   user.SubscriptionExpiresAt.Value > DateTime.UtcNow;
        }
    }
}
