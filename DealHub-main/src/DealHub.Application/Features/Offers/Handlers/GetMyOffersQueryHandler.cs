using MediatR;
using DealHub.Application.Dtos.Common;
using DealHub.Application.Dtos.Responses.Offers;
using DealHub.Application.Queries.Offers;
using DealHub.Domain.Entities;
using DealHub.Domain.Common;
using DealHub.Domain.Enums;

namespace DealHub.Application.Features.Offers.Handlers
{
    public class GetMyOffersQueryHandler : IRequestHandler<GetMyOffersQuery, PaginatedResult<OfferDto>>
    {
        private readonly IGenericRepository<Offer> _offerRepository;

        public GetMyOffersQueryHandler(IGenericRepository<Offer> offerRepository)
        {
            _offerRepository = offerRepository;
        }

        public async Task<PaginatedResult<OfferDto>> Handle(GetMyOffersQuery request, CancellationToken cancellationToken)
        {
            // Get all offers by this user (including all statuses)
            var allOffers = await _offerRepository.FindAsync(o => o.CreatedByUserId == request.UserId && !o.IsDeleted);
            var query = allOffers.AsQueryable();

            // Filter by status if specified
            if (!string.IsNullOrEmpty(request.Status) && request.Status.ToLower() != "all")
            {
                if (Enum.TryParse<OfferStatus>(request.Status, true, out var status))
                {
                    query = query.Where(o => o.Status == status);
                }
            }

            // Get total count
            var totalCount = query.Count();

            // Apply sorting
            query = request.SortBy.ToLower() switch
            {
                "title" => request.SortDirection.ToLower() == "desc" 
                    ? query.OrderByDescending(o => o.Title) 
                    : query.OrderBy(o => o.Title),
                "status" => request.SortDirection.ToLower() == "desc" 
                    ? query.OrderByDescending(o => o.Status) 
                    : query.OrderBy(o => o.Status),
                "validuntil" => request.SortDirection.ToLower() == "desc" 
                    ? query.OrderByDescending(o => o.ValidUntil) 
                    : query.OrderBy(o => o.ValidUntil),
                _ => request.SortDirection.ToLower() == "desc" 
                    ? query.OrderByDescending(o => o.CreatedAt) 
                    : query.OrderBy(o => o.CreatedAt)
            };

            // Apply pagination
            var offers = query
                .Skip((request.PageNumber - 1) * request.PageSize)
                .Take(request.PageSize)
                .ToList();

            // Map to DTOs with status info
            var offerDtos = offers.Select(offer => new OfferDto
            {
                Id = offer.Id,
                Title = offer.Title,
                Description = offer.Description,
                OriginalPrice = offer.OriginalPrice,
                DiscountedPrice = offer.DiscountedPrice,
                DiscountPercentage = offer.DiscountPercentage,
                ImageUrls = offer.ImageUrls?.Split(',').ToArray() ?? Array.Empty<string>(),
                CategoryName = offer.Category?.NameEn ?? "Unknown",
                CategoryId = offer.CategoryId,
                MerchantName = offer.MerchantName,
                ValidFrom = offer.ValidFrom,
                ValidUntil = offer.ValidUntil,
                CreatedAt = offer.CreatedAt,
                CreatedByName = "You",
                Status = offer.Status.ToString(),
                GovernorateIds = offer.OfferGovernorates?.Select(og => og.GovernorateId).ToArray() ?? Array.Empty<int>(),
                GovernorateNames = offer.OfferGovernorates?.Select(og => og.Governorate?.NameEn ?? "Unknown").ToArray() ?? Array.Empty<string>()
            }).ToList();

            return new PaginatedResult<OfferDto>(offerDtos, totalCount, request.PageNumber, request.PageSize);
        }
    }
}
