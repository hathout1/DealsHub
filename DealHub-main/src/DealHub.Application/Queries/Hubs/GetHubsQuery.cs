using MediatR;
using DealHub.Application.Dtos.Common;
using DealHub.Application.Dtos.Responses.Hubs;
using DealHub.Domain.Enums;

namespace DealHub.Application.Queries.Hubs
{
    public class GetHubsQuery : IRequest<PaginatedResult<HubDto>>
    {
        /// <summary>
        /// Search in hub title and hub code
        /// </summary>
        public string? SearchTerm { get; set; }
        
        /// <summary>
        /// Filter by specific offer
        /// </summary>
        public int? OfferId { get; set; }
        
        public int? GovernorateId { get; set; }
        public int? CityId { get; set; }
        
        /// <summary>
        /// Filter by hub status: Open, InProgress, Completed, Cancelled
        /// </summary>
        public HubStatus? Status { get; set; }
        
        /// <summary>
        /// Filter by privacy setting
        /// </summary>
        public bool? IsPrivate { get; set; }
        
        /// <summary>
        /// Only show hubs with available spots
        /// </summary>
        public bool? HasAvailableSpots { get; set; }
        
        /// <summary>
        /// Filter hubs with meetup date after this date
        /// </summary>
        public DateTime? MeetupAfter { get; set; }
        
        /// <summary>
        /// Filter hubs with meetup date before this date
        /// </summary>
        public DateTime? MeetupBefore { get; set; }
        
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 10;
        
        /// <summary>
        /// Sort options: CreatedAt, Participants, MeetupDate, Activity
        /// </summary>
        public string SortBy { get; set; } = "CreatedAt";
        
        /// <summary>
        /// Sort direction: asc, desc
        /// </summary>
        public string SortDirection { get; set; } = "desc";
        
        /// <summary>
        /// Current user ID for checking participation status
        /// </summary>
        public int? CurrentUserId { get; set; }
    }
}
