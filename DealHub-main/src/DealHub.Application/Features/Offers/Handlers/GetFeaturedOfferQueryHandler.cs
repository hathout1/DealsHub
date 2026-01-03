using MediatR;
using DealHub.Application.Queries.Offers;
using DealHub.Application.Dtos.Responses.Offers;
using DealHub.Domain.Common;
using DealHub.Domain.Entities;
using DealHub.Domain.Enums;
using AutoMapper;

namespace DealHub.Application.Features.Offers.Handlers
{
    public class GetFeaturedOfferQueryHandler : IRequestHandler<GetFeaturedOfferQuery, OfferDetailDto>
    {
        private readonly IGenericRepository<Offer> _offerRepository;
        private readonly IGenericRepository<DealHub.Domain.Entities.DealHub> _hubRepository;
        private readonly IGenericRepository<HubParticipant> _hubParticipantRepository;
        private readonly IMapper _mapper;

        public GetFeaturedOfferQueryHandler(
            IGenericRepository<Offer> offerRepository,
            IGenericRepository<DealHub.Domain.Entities.DealHub> hubRepository,
            IGenericRepository<HubParticipant> hubParticipantRepository,
            IMapper mapper)
        {
            _offerRepository = offerRepository;
            _hubRepository = hubRepository;
            _hubParticipantRepository = hubParticipantRepository;
            _mapper = mapper;
        }

        public async Task<OfferDetailDto> Handle(GetFeaturedOfferQuery request, CancellationToken cancellationToken)
        {
            // Get newest active offer
            var offers = await _offerRepository
                .FindAsync(o => o.Status == OfferStatus.Active && !o.IsDeleted && o.ValidUntil > DateTime.UtcNow);

            var offer = offers.OrderByDescending(o => o.CreatedAt).FirstOrDefault();

            if (offer == null)
                return null;

            // Calculate spots left
            var hubsForOffer = await _hubRepository
                .FindAsync(h => h.OfferId == offer.Id && !h.IsDeleted);

            var totalMembers = 0;
            foreach (var hub in hubsForOffer)
            {
                var count = await _hubParticipantRepository
                    .CountAsync(hp => hp.HubId == hub.Id && hp.Status == ParticipantStatus.Active);
                totalMembers += count;
            }

            var spotsLeft = 0; // Will calculate from hubs
            var daysLeft = (offer.ValidUntil - DateTime.UtcNow).Days;
            var discount = offer.OriginalPrice > 0 ? offer.OriginalPrice - offer.DiscountedPrice : 0;
            var discountPercentage = offer.DiscountPercentage;

            var result = new OfferDetailDto
            {
                Id = offer.Id,
                Title = offer.Title,
                Description = offer.Description,
                ImageUrl = offer.ImageUrls,
                Location = "N/A",
                Price = offer.DiscountedPrice,
                OriginalPrice = offer.OriginalPrice > 0 ? offer.OriginalPrice : null,
                Discount = discount > 0 ? discount : null,
                DiscountPercentage = discountPercentage > 0 ? (decimal)discountPercentage : null,
                SpotsLeft = spotsLeft,
                TotalSpots = 0,
                DaysLeft = daysLeft,
                ExpiresAt = offer.ValidUntil,
                CategoryId = offer.CategoryId,
                CategoryName = "Category",
                GovernorateId = 0,
                GovernorateName = "N/A",
                CityId = 0,
                CityName = "N/A",
                CreatedBy = new UserBasicDto
                {
                    Id = 0,
                    FullName = "Merchant",
                    ProfilePhotoUrl = ""
                },
                CreatedAt = offer.CreatedAt
            };

            return result;
        }
    }
}
