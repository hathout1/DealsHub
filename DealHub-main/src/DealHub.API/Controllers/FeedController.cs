using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MediatR;
using DealHub.Application.Queries.Feed;
using DealHub.Application.Dtos.Responses.Feed;
using DealHub.Application.Dtos.Common;

namespace DealHub.API.Controllers
{
    /// <summary>
    /// Public feed endpoints for guests (unauthenticated users).
    /// Guests can only view trending offers - no access to hubs, messages, or user actions.
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    [AllowAnonymous]
    public class FeedController : ControllerBase
    {
        private readonly IMediator _mediator;

        public FeedController(IMediator mediator)
        {
            _mediator = mediator;
        }

        /// <summary>
        /// Get trending offers for the public feed (guest users).
        /// Returns limited offer information suitable for unauthenticated users.
        /// </summary>
        /// <param name="page">Page number (default: 1)</param>
        /// <param name="pageSize">Items per page (default: 20, max: 50)</param>
        /// <param name="categoryId">Filter by category</param>
        /// <param name="governorateId">Filter by governorate</param>
        /// <param name="sortBy">Sort by: trending, newest, popular, expiring (default: trending)</param>
        [HttpGet]
        [ProducesResponseType(typeof(PaginatedResult<FeedOfferDto>), 200)]
        public async Task<ActionResult<PaginatedResult<FeedOfferDto>>> GetFeed(
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 20,
            [FromQuery] int? categoryId = null,
            [FromQuery] int? governorateId = null,
            [FromQuery] string sortBy = "trending")
        {
            // Limit page size to 50 max for guests
            pageSize = Math.Min(pageSize, 50);

            var query = new GetFeedQuery
            {
                Page = page,
                PageSize = pageSize,
                CategoryId = categoryId,
                GovernorateId = governorateId,
                SortBy = sortBy
            };

            var result = await _mediator.Send(query);
            return Ok(result);
        }

        /// <summary>
        /// Get offer categories for filtering on the feed page.
        /// </summary>
        [HttpGet("categories")]
        [ProducesResponseType(typeof(List<FeedCategoryDto>), 200)]
        public async Task<ActionResult<List<FeedCategoryDto>>> GetCategories()
        {
            var result = await _mediator.Send(new GetFeedCategoriesQuery());
            return Ok(result);
        }

        /// <summary>
        /// Get governorates for filtering on the feed page.
        /// </summary>
        [HttpGet("governorates")]
        [ProducesResponseType(typeof(List<FeedGovernorateDto>), 200)]
        public async Task<ActionResult<List<FeedGovernorateDto>>> GetGovernorates()
        {
            var result = await _mediator.Send(new GetFeedGovernoratesQuery());
            return Ok(result);
        }

        /// <summary>
        /// Get a single offer preview for guests (limited info).
        /// </summary>
        /// <param name="id">Offer ID</param>
        [HttpGet("offers/{id:int}")]
        [ProducesResponseType(typeof(FeedOfferDetailDto), 200)]
        [ProducesResponseType(404)]
        public async Task<ActionResult<FeedOfferDetailDto>> GetOfferPreview(int id)
        {
            var result = await _mediator.Send(new GetFeedOfferQuery { OfferId = id });
            
            if (result == null)
                return NotFound(new { message = "Offer not found or not available" });
                
            return Ok(result);
        }
    }
}
