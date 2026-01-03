using MediatR;
using DealHub.Application.Dtos.Responses.Hubs;

namespace DealHub.Application.Queries.Hubs
{
    public class GetHubParticipantsQuery : IRequest<IEnumerable<HubParticipantDto>>
    {
        public string HubCode { get; set; }
    }
}
