using MediatR;
using DealHub.Application.Dtos.Common;
using DealHub.Application.Dtos.Responses.Offers;
using DealHub.Application.Dtos.Requests.Offers;
using DealHub.Application.Queries.Offers;
using DealHub.Domain.Entities;
using DealHub.Domain.Common;
using DealHub.Domain.Enums;
using System.Linq.Expressions;
using System.Linq;

namespace DealHub.Application.Features.Offers.Handlers
{
    public class GetOffersQueryHandler : IRequestHandler<GetOffersQuery, PaginatedResult<OfferDto>>
    {
        private readonly IGenericRepository<Offer> _offerRepository;
        private readonly IGenericRepository<Category> _categoryRepository;

        public GetOffersQueryHandler(
            IGenericRepository<Offer> offerRepository,
            IGenericRepository<Category> categoryRepository)
        {
            _offerRepository = offerRepository;
            _categoryRepository = categoryRepository;
        }

        public async Task<PaginatedResult<OfferDto>> Handle(GetOffersQuery request, CancellationToken cancellationToken)
        {
            var filter = request.Filter;

            // Build query dynamically
            var query = await BuildOfferQuery(filter);

            // Get total count
            var totalCount = query.Count();

            // Apply sorting
            query = ApplySorting(query, filter);

            // Apply pagination
            var offers = query
                .Skip((filter.PageNumber - 1) * filter.PageSize)
                .Take(filter.PageSize)
                .ToList();

            // Map to DTOs
            var offerDtos = new List<OfferDto>();
            foreach (var offer in offers)
            {
                var governorateIds = offer.OfferGovernorates?.Select(og => og.GovernorateId).ToArray() ?? Array.Empty<int>();
                var governorateNames = offer.OfferGovernorates?.Select(og => og.Governorate?.NameEn ?? "Unknown").ToArray() ?? Array.Empty<string>();

                offerDtos.Add(new OfferDto
                {
                    Id = offer.Id,
                    Title = offer.Title,
                    Description = offer.Description,
                    OriginalPrice = offer.OriginalPrice,
                    DiscountedPrice = offer.DiscountedPrice,
                    DiscountPercentage = offer.DiscountPercentage,
                    ImageUrls = offer.ImageUrls?.Split(',').ToArray() ?? Array.Empty<string>(),
                    CategoryName = offer.Category?.NameEn ?? "Unknown",
                    MerchantName = offer.MerchantName,
                    ValidFrom = offer.ValidFrom,
                    ValidUntil = offer.ValidUntil,
                    CreatedAt = offer.CreatedAt,
                    CreatedByName = offer.CreatedBy?.FirstName + " " + offer.CreatedBy?.LastName ?? "Unknown",
                    GovernorateIds = governorateIds,
                    GovernorateNames = governorateNames
                });
            }

            return new PaginatedResult<OfferDto>(offerDtos, totalCount, filter.PageNumber, filter.PageSize);
        }

        private async Task<IQueryable<Offer>> BuildOfferQuery(OfferFilterDto filter)
        {
            var query = (await _offerRepository.GetAllAsync()).AsQueryable();

            // Search in title, description, and merchant name
            if (!string.IsNullOrWhiteSpace(filter.SearchTerm))
            {
                var term = filter.SearchTerm.ToLower();
                query = query.Where(o => 
                    (o.Title ?? "").ToLower().Contains(term) || 
                    (o.Description ?? "").ToLower().Contains(term) ||
                    (o.MerchantName ?? "").ToLower().Contains(term));
            }

            if (filter.CategoryId.HasValue)
            {
                query = query.Where(o => o.CategoryId == filter.CategoryId.Value);
            }

            // Filter by Governorate
            if (filter.GovernorateId.HasValue)
            {
                query = query.Where(o => o.OfferGovernorates.Any(og => og.GovernorateId == filter.GovernorateId.Value));
            }

            // Filter by City (requires governorate context)
            if (filter.CityId.HasValue)
            {
                query = query.Where(o => o.OfferGovernorates.Any(og => og.Governorate.Cities.Any(c => c.Id == filter.CityId.Value)));
            }

            // Discount filters
            if (filter.MinDiscount.HasValue)
            {
                query = query.Where(o => o.DiscountPercentage >= filter.MinDiscount.Value);
            }

            if (filter.MaxDiscount.HasValue)
            {
                query = query.Where(o => o.DiscountPercentage <= filter.MaxDiscount.Value);
            }

            // Price filters (discounted price)
            if (filter.MinPrice.HasValue)
            {
                query = query.Where(o => o.DiscountedPrice >= filter.MinPrice.Value);
            }

            if (filter.MaxPrice.HasValue)
            {
                query = query.Where(o => o.DiscountedPrice <= filter.MaxPrice.Value);
            }

            // Date filters
            if (filter.CreatedAfter.HasValue)
            {
                query = query.Where(o => o.CreatedAt >= filter.CreatedAfter.Value);
            }

            if (filter.CreatedBefore.HasValue)
            {
                query = query.Where(o => o.CreatedAt <= filter.CreatedBefore.Value);
            }

            // Expiring within N days
            if (filter.ExpiringWithinDays.HasValue)
            {
                var expiryDate = DateTime.UtcNow.AddDays(filter.ExpiringWithinDays.Value);
                query = query.Where(o => o.ValidUntil <= expiryDate && o.ValidUntil > DateTime.UtcNow);
            }

            // Active filter
            if (filter.IsActive == true)
            {
                query = query.Where(o => !o.IsDeleted && o.ValidUntil >= DateTime.UtcNow);
            }

            // By default, only show Active (approved) offers to regular users
            // Admin endpoints will have their own query without this filter
            query = query.Where(o => o.Status == OfferStatus.Active);

            return query;
        }

        private IQueryable<Offer> ApplySorting(IQueryable<Offer> query, OfferFilterDto filter)
        {
            switch (filter.SortBy.ToLower())
            {
                case "discount":
                    query = filter.SortDirection.ToLower() == "desc"
                        ? query.OrderByDescending(o => o.DiscountPercentage)
                        : query.OrderBy(o => o.DiscountPercentage);
                    break;
                case "price":
                    query = filter.SortDirection.ToLower() == "desc"
                        ? query.OrderByDescending(o => o.DiscountedPrice)
                        : query.OrderBy(o => o.DiscountedPrice);
                    break;
                case "expiring":
                    // Soonest expiring first
                    query = filter.SortDirection.ToLower() == "desc"
                        ? query.OrderByDescending(o => o.ValidUntil)
                        : query.OrderBy(o => o.ValidUntil);
                    break;
                default: // "createdat"
                    query = filter.SortDirection.ToLower() == "desc"
                        ? query.OrderByDescending(o => o.CreatedAt)
                        : query.OrderBy(o => o.CreatedAt);
                    break;
            }

            return query;
        }
    }
}
