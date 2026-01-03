using MediatR;

namespace DealHub.Application.Commands.Hubs
{
    public class InviteUserCommand : IRequest<bool>
    {
        public string HubCode { get; set; }
        public int InvitedUserId { get; set; }
        public int InvitingUserId { get; set; }
        public string InvitationMessage { get; set; }
    }
}
