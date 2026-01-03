using DealHub.Domain.Enums;

namespace DealHub.Application.Dtos.Responses.Invitations
{
    public class InvitationDto
    {
        public string InvitationCode { get; set; }
        public int HubId { get; set; }
        public string HubCode { get; set; }
        public int SenderId { get; set; }
        public int? RecipientId { get; set; }
        public string? RecipientEmail { get; set; }
        public InvitationStatus Status { get; set; }
        public DateTime SentAt { get; set; }
        public DateTime? RespondedAt { get; set; }
    }
}
