using MediatR;
using DealHub.Application.Dtos.Common;
using DealHub.Application.Dtos.Responses.Feed;

namespace DealHub.Application.Queries.Feed
{
    /// <summary>
    /// Query to get trending offers for the public feed (guests).
    /// </summary>
    public class GetFeedQuery : IRequest<PaginatedResult<FeedOfferDto>>
    {
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 20;
        public int? CategoryId { get; set; }
        public int? GovernorateId { get; set; }
        
        /// <summary>
        /// Sort options: trending, newest, popular, expiring
        /// </summary>
        public string SortBy { get; set; } = "trending";
    }

    /// <summary>
    /// Query to get categories for feed filtering.
    /// </summary>
    public class GetFeedCategoriesQuery : IRequest<List<FeedCategoryDto>>
    {
    }

    /// <summary>
    /// Query to get governorates for feed filtering.
    /// </summary>
    public class GetFeedGovernoratesQuery : IRequest<List<FeedGovernorateDto>>
    {
    }

    /// <summary>
    /// Query to get a single offer preview for guests.
    /// </summary>
    public class GetFeedOfferQuery : IRequest<FeedOfferDetailDto?>
    {
        public int OfferId { get; set; }
    }
}
