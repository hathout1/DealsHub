using MediatR;
using DealHub.Application.Dtos.Responses.Hubs;

namespace DealHub.Application.Queries.Hubs
{
    public class GetHubByCodeQuery : IRequest<HubDetailsDto>
    {
        public string HubCode { get; set; }
        public int? CurrentUserId { get; set; }
    }
}
