using MediatR;
using DealHub.Application.Dtos.Responses.Hubs;

namespace DealHub.Application.Queries.Hubs
{
    /// <summary>
    /// Query to get pending participant requests for a hub (hub owner only)
    /// </summary>
    public class GetPendingParticipantsQuery : IRequest<IEnumerable<HubParticipantDto>>
    {
        public string HubCode { get; set; } = string.Empty;
        public int RequestingUserId { get; set; }  // Hub owner making the request
    }
}
