using DealHub.Domain.Enums;

namespace DealHub.Application.Dtos.Responses.Hubs
{
    public class HubDetailsDto
    {
        public int Id { get; set; }
        public int OfferId { get; set; }
        public string OfferTitle { get; set; }
        public string HubCode { get; set; }
        public string Title { get; set; }
        public int GovernorateId { get; set; }
        public int? CityId { get; set; }
        public int MaxParticipants { get; set; }
        public int CurrentParticipants { get; set; }
        public HubStatus Status { get; set; }
        public bool IsPrivate { get; set; }
        public string MeetupLocation { get; set; }
        public DateTime? MeetupDate { get; set; }
        public string Notes { get; set; }
        public string GovernorateName { get; set; }
        public string CityName { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? CompletedAt { get; set; }
        public DateTime? CancelledAt { get; set; }
        public int? CreatedByUserId { get; set; }
        public string CreatedByName { get; set; }
        public bool IsUserParticipant { get; set; }
        public int MessageCount { get; set; }
        public ICollection<HubParticipantDto> Participants { get; set; }
        public ICollection<HubMessageDto> RecentMessages { get; set; }
    }
}
