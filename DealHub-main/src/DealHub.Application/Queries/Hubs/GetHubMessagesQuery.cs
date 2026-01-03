using MediatR;
using DealHub.Application.Dtos.Responses.Hubs;
using DealHub.Application.Dtos.Common;

namespace DealHub.Application.Queries.Hubs
{
    /// <summary>
    /// Query to get messages from a hub with pagination (active participants only)
    /// </summary>
    public class GetHubMessagesQuery : IRequest<PagedResult<HubMessageDto>>
    {
        public string HubCode { get; set; } = string.Empty;
        public int UserId { get; set; }  // Requesting user (to mark own messages)
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 50;
        public DateTime? Before { get; set; }  // For loading older messages
    }
}
