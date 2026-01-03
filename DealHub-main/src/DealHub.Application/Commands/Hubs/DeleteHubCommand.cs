using MediatR;

namespace DealHub.Application.Commands.Hubs
{
    public class DeleteHubCommand : IRequest<bool>
    {
        public string HubCode { get; set; }
        public int UserId { get; set; }
    }
}
