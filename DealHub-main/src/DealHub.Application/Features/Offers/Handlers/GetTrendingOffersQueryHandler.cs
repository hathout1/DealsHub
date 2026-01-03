using MediatR;
using DealHub.Application.Queries.Offers;
using DealHub.Application.Dtos.Responses.Offers;
using DealHub.Domain.Common;
using DealHub.Domain.Entities;
using DealHub.Domain.Enums;
using AutoMapper;

namespace DealHub.Application.Features.Offers.Handlers
{
    public class GetTrendingOffersQueryHandler : IRequestHandler<GetTrendingOffersQuery, List<TrendingOfferDto>>
    {
        private readonly IGenericRepository<Offer> _offerRepository;
        private readonly IGenericRepository<DealHub.Domain.Entities.DealHub> _hubRepository;
        private readonly IGenericRepository<HubParticipant> _hubParticipantRepository;
        private readonly IGenericRepository<OfferGovernorate> _offerGovernorateRepository;
        private readonly IGenericRepository<Governorate> _governorateRepository;
        private readonly IGenericRepository<Category> _categoryRepository;
        private readonly IMapper _mapper;

        public GetTrendingOffersQueryHandler(
            IGenericRepository<Offer> offerRepository,
            IGenericRepository<DealHub.Domain.Entities.DealHub> hubRepository,
            IGenericRepository<HubParticipant> hubParticipantRepository,
            IGenericRepository<OfferGovernorate> offerGovernorateRepository,
            IGenericRepository<Governorate> governorateRepository,
            IGenericRepository<Category> categoryRepository,
            IMapper mapper)
        {
            _offerRepository = offerRepository;
            _hubRepository = hubRepository;
            _hubParticipantRepository = hubParticipantRepository;
            _offerGovernorateRepository = offerGovernorateRepository;
            _governorateRepository = governorateRepository;
            _categoryRepository = categoryRepository;
            _mapper = mapper;
        }

        public async Task<List<TrendingOfferDto>> Handle(GetTrendingOffersQuery request, CancellationToken cancellationToken)
        {
            // Get active offers
            var offers = await _offerRepository
                .FindAsync(o => o.Status == OfferStatus.Active && !o.IsDeleted && o.ValidUntil > DateTime.UtcNow);

            // Filter by category if specified
            if (request.CategoryId.HasValue)
            {
                offers = offers.Where(o => o.CategoryId == request.CategoryId.Value).ToList();
            }

            // Get all governorates for lookup
            var allGovernorates = await _governorateRepository.GetAllAsync();
            var governorateDict = allGovernorates.ToDictionary(g => g.Id, g => g.NameEn);

            // Get all categories for lookup
            var allCategories = await _categoryRepository.GetAllAsync();
            var categoryDict = allCategories.ToDictionary(c => c.Id, c => c.NameEn);

            var trendingOffers = new List<TrendingOfferDto>();

            foreach (var offer in offers)
            {
                // Get offer governorates
                var offerGovernorates = await _offerGovernorateRepository
                    .FindAsync(og => og.OfferId == offer.Id);
                var governorateIds = offerGovernorates.Select(og => og.GovernorateId).ToArray();
                var governorateNames = governorateIds
                    .Select(id => governorateDict.TryGetValue(id, out var name) ? name : "Unknown")
                    .ToArray();

                // Filter by governorate if specified
                if (request.GovernorateId.HasValue && !governorateIds.Contains(request.GovernorateId.Value))
                {
                    continue;
                }

                // Filter by city if specified (check hubs in that city)
                if (request.CityId.HasValue)
                {
                    var hubsInCity = await _hubRepository
                        .CountAsync(h => h.OfferId == offer.Id && !h.IsDeleted && h.CityId == request.CityId.Value);
                    if (hubsInCity == 0)
                    {
                        continue;
                    }
                }

                // Count ACTIVE hubs (Open or InProgress) - PRIMARY RANKING FACTOR
                var activeHubCount = await _hubRepository
                    .CountAsync(h => h.OfferId == offer.Id 
                        && !h.IsDeleted 
                        && (h.Status == HubStatus.Open || h.Status == HubStatus.InProgress));

                // Get all hubs for this offer
                var hubs = await _hubRepository
                    .FindAsync(h => h.OfferId == offer.Id && !h.IsDeleted);

                var totalSpots = 0;
                var spotsTaken = 0;

                foreach (var hub in hubs)
                {
                    totalSpots += hub.MaxParticipants;
                    var members = await _hubParticipantRepository
                        .CountAsync(hp => hp.HubId == hub.Id && hp.Status == ParticipantStatus.Active);
                    spotsTaken += members;
                }

                var spotsLeft = totalSpots - spotsTaken;
                if (totalSpots == 0) totalSpots = 100; // Default if no hubs yet

                // Calculate trend percentage based on spots filled
                var trendValue = totalSpots > 0 ? (int)((spotsTaken * 100.0) / totalSpots) : 0;

                // Calculate days left
                var daysLeft = (int)(offer.ValidUntil - DateTime.UtcNow).TotalDays;
                if (daysLeft < 0) daysLeft = 0;

                // Get category name
                var categoryName = categoryDict.TryGetValue(offer.CategoryId, out var catName) ? catName : "Unknown";

                // Build location string
                var location = governorateNames.Length > 0 
                    ? string.Join(", ", governorateNames.Take(2)) + (governorateNames.Length > 2 ? $" +{governorateNames.Length - 2}" : "")
                    : "All Egypt";

                trendingOffers.Add(new TrendingOfferDto
                {
                    Id = offer.Id,
                    Title = offer.Title,
                    Description = offer.Description?.Length > 100 
                        ? offer.Description.Substring(0, 100) + "..." 
                        : offer.Description,
                    Location = location,
                    Trend = activeHubCount > 0 ? $"+{activeHubCount} hubs" : "New",
                    TrendValue = trendValue,
                    OriginalPrice = offer.OriginalPrice,
                    Price = offer.DiscountedPrice,
                    DiscountPercentage = offer.DiscountPercentage,
                    ImageUrl = offer.ImageUrls,
                    SpotsLeft = spotsLeft > 0 ? spotsLeft : 0,
                    TotalSpots = totalSpots,
                    ActiveHubCount = activeHubCount,
                    CategoryId = offer.CategoryId,
                    CategoryName = categoryName,
                    GovernorateIds = governorateIds,
                    GovernorateNames = governorateNames,
                    MerchantName = offer.MerchantName,
                    ValidFrom = offer.ValidFrom,
                    ValidUntil = offer.ValidUntil,
                    DaysLeft = daysLeft
                });
            }

            // Sort by active hub count (primary), then by trend value (secondary)
            return trendingOffers
                .OrderByDescending(o => o.ActiveHubCount)
                .ThenByDescending(o => o.TrendValue)
                .Take(request.Limit)
                .ToList();
        }
    }
}
