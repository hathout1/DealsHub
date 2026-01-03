using DealHub.Domain.Enums;

namespace DealHub.Application.Dtos.Responses.Hubs
{
    public class HubParticipantDto
    {
        public int UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public string? Email { get; set; }
        public string? PhoneNumber { get; set; }
        public string? ProfileImageUrl { get; set; }
        public DateTime? JoinedAt { get; set; }
        public bool IsOwner { get; set; }
        public ParticipantStatus Status { get; set; }
        
        // Location details
        public int? GovernorateId { get; set; }
        public string? GovernorateName { get; set; }
        public int? CityId { get; set; }
        public string? CityName { get; set; }
        
        // Activity & verification
        public DateTime? LastLoginAt { get; set; }
        public bool EmailConfirmed { get; set; }
        public DateTime? MemberSince { get; set; }
        
        // User statistics
        public int TotalOffers { get; set; }
        public int TotalHubs { get; set; }
    }
}
