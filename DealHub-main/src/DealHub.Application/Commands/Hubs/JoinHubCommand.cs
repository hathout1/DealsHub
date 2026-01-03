using MediatR;
using DealHub.Application.Dtos.Responses.Hubs;

namespace DealHub.Application.Commands.Hubs
{
    public class JoinHubCommand : IRequest<HubJoinResultDto>
    {
        public string HubCode { get; set; } = string.Empty;
        public int UserId { get; set; }
    }
}
