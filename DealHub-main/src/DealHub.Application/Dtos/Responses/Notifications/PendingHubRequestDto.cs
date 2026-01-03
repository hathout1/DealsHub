namespace DealHub.Application.Dtos.Responses.Notifications
{
    public class PendingHubRequestDto
    {
        public int Id { get; set; }           // HubParticipant.Id
        public int UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public string UserEmail { get; set; } = string.Empty;
        public string UserAvatar { get; set; } = string.Empty; // Initials like "JD"
        public string? UserProfileImageUrl { get; set; }
        public int HubId { get; set; }
        public string HubCode { get; set; } = string.Empty;
        public string HubName { get; set; } = string.Empty;
        public int OfferId { get; set; }
        public string OfferTitle { get; set; } = string.Empty;
        public DateTime RequestedAt { get; set; }
        public string? Message { get; set; }  // Optional join message
    }
}
