namespace DealHub.Application.Dtos.Requests.Invitations
{
    public class SendInvitationDto
    {
        public int? RecipientId { get; set; }
        public string? RecipientEmail { get; set; }
        public string? Message { get; set; }
    }
}
