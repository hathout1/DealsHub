using MediatR;
using DealHub.Application.Dtos.Responses.Hubs;

namespace DealHub.Application.Commands.Hubs
{
    /// <summary>
    /// Command to approve a pending participant's join request (hub owner or admin)
    /// </summary>
    public class ApproveParticipantCommand : IRequest<HubParticipantDto>
    {
        public string HubCode { get; set; } = string.Empty;
        public int ParticipantUserId { get; set; }
        public int RequestingUserId { get; set; }  // Hub owner or admin making the request
        public bool IsAdmin { get; set; } = false;  // True if request is from admin
    }
}
