namespace DealHub.Application.Dtos.Requests.Hubs
{
    public class UpdateHubDto
    {
        public string? Title { get; set; }
        public int? MaxParticipants { get; set; }
        public bool? IsPrivate { get; set; }
        public string? MeetupLocation { get; set; }
        public DateTime? MeetupDate { get; set; }
        public string? Notes { get; set; }
        public int? GovernorateId { get; set; }
        public int? CityId { get; set; }
    }
}
