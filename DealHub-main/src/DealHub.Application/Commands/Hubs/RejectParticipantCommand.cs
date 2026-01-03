using MediatR;

namespace DealHub.Application.Commands.Hubs
{
    /// <summary>
    /// Command to reject a pending participant's join request (hub owner or admin)
    /// </summary>
    public class RejectParticipantCommand : IRequest<bool>
    {
        public string HubCode { get; set; } = string.Empty;
        public int ParticipantUserId { get; set; }
        public int RequestingUserId { get; set; }  // Hub owner or admin making the request
        public string? Reason { get; set; }
        public bool IsAdmin { get; set; } = false;  // True if request is from admin
    }
}
