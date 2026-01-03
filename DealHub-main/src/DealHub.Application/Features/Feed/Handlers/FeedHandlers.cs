using MediatR;
using DealHub.Application.Queries.Feed;
using DealHub.Application.Dtos.Common;
using DealHub.Application.Dtos.Responses.Feed;
using DealHub.Domain.Common;
using DealHub.Domain.Entities;
using DealHub.Domain.Enums;
using HubEntity = DealHub.Domain.Entities.DealHub;

namespace DealHub.Application.Features.Feed.Handlers
{
    public class GetFeedQueryHandler : IRequestHandler<GetFeedQuery, PaginatedResult<FeedOfferDto>>
    {
        private readonly IGenericRepository<Offer> _offerRepository;
        private readonly IGenericRepository<HubEntity> _hubRepository;
        private readonly IGenericRepository<HubParticipant> _participantRepository;
        private readonly IGenericRepository<OfferGovernorate> _offerGovernorateRepository;
        private readonly IGenericRepository<Governorate> _governorateRepository;
        private readonly IGenericRepository<Category> _categoryRepository;

        public GetFeedQueryHandler(
            IGenericRepository<Offer> offerRepository,
            IGenericRepository<HubEntity> hubRepository,
            IGenericRepository<HubParticipant> participantRepository,
            IGenericRepository<OfferGovernorate> offerGovernorateRepository,
            IGenericRepository<Governorate> governorateRepository,
            IGenericRepository<Category> categoryRepository)
        {
            _offerRepository = offerRepository;
            _hubRepository = hubRepository;
            _participantRepository = participantRepository;
            _offerGovernorateRepository = offerGovernorateRepository;
            _governorateRepository = governorateRepository;
            _categoryRepository = categoryRepository;
        }

        public async Task<PaginatedResult<FeedOfferDto>> Handle(GetFeedQuery request, CancellationToken cancellationToken)
        {
            // Get active, approved offers only
            var offers = await _offerRepository.FindAsync(o => 
                o.Status == OfferStatus.Active && 
                !o.IsDeleted && 
                o.ValidUntil > DateTime.UtcNow);

            // Filter by category
            if (request.CategoryId.HasValue)
            {
                offers = offers.Where(o => o.CategoryId == request.CategoryId.Value).ToList();
            }

            // Load lookups
            var allGovernorates = await _governorateRepository.GetAllAsync();
            var governorateDict = allGovernorates.ToDictionary(g => g.Id, g => g.NameEn);
            
            var allCategories = await _categoryRepository.GetAllAsync();
            var categoryDict = allCategories.ToDictionary(c => c.Id, c => c.NameEn);

            var feedOffers = new List<FeedOfferDto>();

            foreach (var offer in offers)
            {
                // Get offer governorates
                var offerGovernorates = await _offerGovernorateRepository
                    .FindAsync(og => og.OfferId == offer.Id);
                var governorateIds = offerGovernorates.Select(og => og.GovernorateId).ToArray();

                // Filter by governorate
                if (request.GovernorateId.HasValue && !governorateIds.Contains(request.GovernorateId.Value))
                {
                    continue;
                }

                // Get primary location name
                var primaryLocation = governorateIds.Length > 0 && governorateDict.TryGetValue(governorateIds[0], out var name) 
                    ? name 
                    : "Egypt";

                // Count active hubs
                var activeHubCount = await _hubRepository.CountAsync(h => 
                    h.OfferId == offer.Id && 
                    !h.IsDeleted && 
                    (h.Status == HubStatus.Open || h.Status == HubStatus.InProgress));

                // Count total participants across all hubs
                var hubs = await _hubRepository.FindAsync(h => h.OfferId == offer.Id && !h.IsDeleted);
                var totalParticipants = 0;
                foreach (var hub in hubs)
                {
                    var count = await _participantRepository.CountAsync(hp => 
                        hp.HubId == hub.Id && hp.Status == ParticipantStatus.Active);
                    totalParticipants += count;
                }

                // Calculate trending score
                // Score = (HubCount * 10) + (Participants * 2) + RecencyBonus + ExpiringBonus
                var daysOld = (DateTime.UtcNow - offer.CreatedAt).TotalDays;
                var recencyBonus = daysOld < 1 ? 50 : daysOld < 3 ? 30 : daysOld < 7 ? 15 : 0;
                
                var daysLeft = (int)(offer.ValidUntil - DateTime.UtcNow).TotalDays;
                var expiringBonus = daysLeft <= 3 ? 20 : daysLeft <= 7 ? 10 : 0;
                
                var trendingScore = (activeHubCount * 10) + (totalParticipants * 2) + recencyBonus + expiringBonus;

                // Get category name
                var categoryName = categoryDict.TryGetValue(offer.CategoryId, out var catName) ? catName : "Other";

                // Get thumbnail (first image)
                var imageUrls = !string.IsNullOrEmpty(offer.ImageUrls) 
                    ? offer.ImageUrls.Split(',', StringSplitOptions.RemoveEmptyEntries) 
                    : Array.Empty<string>();
                var thumbnail = imageUrls.Length > 0 ? imageUrls[0].Trim() : "";

                feedOffers.Add(new FeedOfferDto
                {
                    Id = offer.Id,
                    Title = offer.Title,
                    Description = offer.Description?.Length > 200 
                        ? offer.Description.Substring(0, 200) + "..." 
                        : offer.Description ?? "",
                    ThumbnailUrl = thumbnail,
                    OriginalPrice = offer.OriginalPrice,
                    DiscountedPrice = offer.DiscountedPrice,
                    DiscountPercentage = offer.DiscountPercentage,
                    CategoryId = offer.CategoryId,
                    CategoryName = categoryName,
                    Location = primaryLocation,
                    MerchantName = offer.MerchantName ?? "",
                    ExpiresAt = offer.ValidUntil,
                    DaysLeft = daysLeft < 0 ? 0 : daysLeft,
                    IsExpiringSoon = daysLeft <= 3,
                    HubCount = activeHubCount,
                    TotalParticipants = totalParticipants,
                    TrendingScore = trendingScore,
                    CreatedAt = offer.CreatedAt
                });
            }

            // Apply sorting
            var sortedOffers = request.SortBy.ToLower() switch
            {
                "newest" => feedOffers.OrderByDescending(o => o.CreatedAt),
                "popular" => feedOffers.OrderByDescending(o => o.TotalParticipants),
                "expiring" => feedOffers.OrderBy(o => o.DaysLeft),
                "discount" => feedOffers.OrderByDescending(o => o.DiscountPercentage),
                _ => feedOffers.OrderByDescending(o => o.TrendingScore) // trending (default)
            };

            var totalCount = sortedOffers.Count();

            // Apply pagination
            var pagedOffers = sortedOffers
                .Skip((request.Page - 1) * request.PageSize)
                .Take(request.PageSize)
                .ToList();

            return new PaginatedResult<FeedOfferDto>(pagedOffers, totalCount, request.Page, request.PageSize);
        }
    }

    public class GetFeedCategoriesQueryHandler : IRequestHandler<GetFeedCategoriesQuery, List<FeedCategoryDto>>
    {
        private readonly IGenericRepository<Category> _categoryRepository;
        private readonly IGenericRepository<Offer> _offerRepository;

        public GetFeedCategoriesQueryHandler(
            IGenericRepository<Category> categoryRepository,
            IGenericRepository<Offer> offerRepository)
        {
            _categoryRepository = categoryRepository;
            _offerRepository = offerRepository;
        }

        public async Task<List<FeedCategoryDto>> Handle(GetFeedCategoriesQuery request, CancellationToken cancellationToken)
        {
            var categories = await _categoryRepository.GetAllAsync();
            var result = new List<FeedCategoryDto>();

            foreach (var category in categories.Where(c => !c.IsDeleted))
            {
                // Count active offers in this category
                var offerCount = await _offerRepository.CountAsync(o => 
                    o.CategoryId == category.Id && 
                    o.Status == OfferStatus.Active && 
                    !o.IsDeleted && 
                    o.ValidUntil > DateTime.UtcNow);

                result.Add(new FeedCategoryDto
                {
                    Id = category.Id,
                    Name = category.NameEn,
                    IconUrl = category.IconUrl,
                    OfferCount = offerCount
                });
            }

            // Sort by offer count descending, then by name
            return result.OrderByDescending(c => c.OfferCount).ThenBy(c => c.Name).ToList();
        }
    }

    public class GetFeedGovernoratesQueryHandler : IRequestHandler<GetFeedGovernoratesQuery, List<FeedGovernorateDto>>
    {
        private readonly IGenericRepository<Governorate> _governorateRepository;
        private readonly IGenericRepository<OfferGovernorate> _offerGovernorateRepository;
        private readonly IGenericRepository<Offer> _offerRepository;

        public GetFeedGovernoratesQueryHandler(
            IGenericRepository<Governorate> governorateRepository,
            IGenericRepository<OfferGovernorate> offerGovernorateRepository,
            IGenericRepository<Offer> offerRepository)
        {
            _governorateRepository = governorateRepository;
            _offerGovernorateRepository = offerGovernorateRepository;
            _offerRepository = offerRepository;
        }

        public async Task<List<FeedGovernorateDto>> Handle(GetFeedGovernoratesQuery request, CancellationToken cancellationToken)
        {
            var governorates = await _governorateRepository.GetAllAsync();
            var result = new List<FeedGovernorateDto>();

            // Get all active offer IDs
            var activeOffers = await _offerRepository.FindAsync(o => 
                o.Status == OfferStatus.Active && 
                !o.IsDeleted && 
                o.ValidUntil > DateTime.UtcNow);
            var activeOfferIds = activeOffers.Select(o => o.Id).ToHashSet();

            foreach (var gov in governorates)
            {
                // Count active offers in this governorate
                var offerGovernorates = await _offerGovernorateRepository
                    .FindAsync(og => og.GovernorateId == gov.Id);
                var offerCount = offerGovernorates.Count(og => activeOfferIds.Contains(og.OfferId));

                result.Add(new FeedGovernorateDto
                {
                    Id = gov.Id,
                    Name = gov.NameEn,
                    OfferCount = offerCount
                });
            }

            // Sort by offer count descending, then by name
            return result.OrderByDescending(g => g.OfferCount).ThenBy(g => g.Name).ToList();
        }
    }

    public class GetFeedOfferQueryHandler : IRequestHandler<GetFeedOfferQuery, FeedOfferDetailDto?>
    {
        private readonly IGenericRepository<Offer> _offerRepository;
        private readonly IGenericRepository<HubEntity> _hubRepository;
        private readonly IGenericRepository<HubParticipant> _participantRepository;
        private readonly IGenericRepository<OfferGovernorate> _offerGovernorateRepository;
        private readonly IGenericRepository<Governorate> _governorateRepository;
        private readonly IGenericRepository<Category> _categoryRepository;

        public GetFeedOfferQueryHandler(
            IGenericRepository<Offer> offerRepository,
            IGenericRepository<HubEntity> hubRepository,
            IGenericRepository<HubParticipant> participantRepository,
            IGenericRepository<OfferGovernorate> offerGovernorateRepository,
            IGenericRepository<Governorate> governorateRepository,
            IGenericRepository<Category> categoryRepository)
        {
            _offerRepository = offerRepository;
            _hubRepository = hubRepository;
            _participantRepository = participantRepository;
            _offerGovernorateRepository = offerGovernorateRepository;
            _governorateRepository = governorateRepository;
            _categoryRepository = categoryRepository;
        }

        public async Task<FeedOfferDetailDto?> Handle(GetFeedOfferQuery request, CancellationToken cancellationToken)
        {
            var offer = await _offerRepository.GetByIdAsync(request.OfferId);
            
            if (offer == null || offer.IsDeleted || offer.Status != OfferStatus.Active || offer.ValidUntil <= DateTime.UtcNow)
            {
                return null;
            }

            // Get governorates
            var offerGovernorates = await _offerGovernorateRepository.FindAsync(og => og.OfferId == offer.Id);
            var allGovernorates = await _governorateRepository.GetAllAsync();
            var governorateDict = allGovernorates.ToDictionary(g => g.Id, g => g.NameEn);
            
            var governorateIds = offerGovernorates.Select(og => og.GovernorateId).ToArray();
            var governorateNames = governorateIds
                .Select(id => governorateDict.TryGetValue(id, out var name) ? name : "Unknown")
                .ToArray();

            // Get category
            var category = await _categoryRepository.GetByIdAsync(offer.CategoryId);

            // Count active hubs
            var activeHubCount = await _hubRepository.CountAsync(h => 
                h.OfferId == offer.Id && 
                !h.IsDeleted && 
                (h.Status == HubStatus.Open || h.Status == HubStatus.InProgress));

            // Count total participants
            var hubs = await _hubRepository.FindAsync(h => h.OfferId == offer.Id && !h.IsDeleted);
            var totalParticipants = 0;
            foreach (var hub in hubs)
            {
                var count = await _participantRepository.CountAsync(hp => 
                    hp.HubId == hub.Id && hp.Status == ParticipantStatus.Active);
                totalParticipants += count;
            }

            var daysLeft = (int)(offer.ValidUntil - DateTime.UtcNow).TotalDays;

            // Parse images
            var imageUrls = !string.IsNullOrEmpty(offer.ImageUrls) 
                ? offer.ImageUrls.Split(',', StringSplitOptions.RemoveEmptyEntries).Select(u => u.Trim()).ToArray()
                : Array.Empty<string>();

            return new FeedOfferDetailDto
            {
                Id = offer.Id,
                Title = offer.Title,
                Description = offer.Description ?? "",
                ImageUrls = imageUrls,
                OriginalPrice = offer.OriginalPrice,
                DiscountedPrice = offer.DiscountedPrice,
                DiscountPercentage = offer.DiscountPercentage,
                CategoryId = offer.CategoryId,
                CategoryName = category?.NameEn ?? "Other",
                GovernorateIds = governorateIds,
                GovernorateNames = governorateNames,
                MerchantName = offer.MerchantName ?? "",
                TermsAndConditions = offer.TermsAndConditions,
                ValidFrom = offer.ValidFrom,
                ValidUntil = offer.ValidUntil,
                DaysLeft = daysLeft < 0 ? 0 : daysLeft,
                ActiveHubCount = activeHubCount,
                TotalParticipants = totalParticipants,
                CallToAction = activeHubCount > 0 
                    ? $"Join {activeHubCount} active hub{(activeHubCount > 1 ? "s" : "")} to save money!"
                    : "Login to create a hub and start saving!"
            };
        }
    }
}
