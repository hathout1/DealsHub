using MediatR;
using DealHub.Application.Dtos.Responses.Hubs;

namespace DealHub.Application.Commands.Hubs
{
    public class CreateHubCommand : IRequest<HubDetailsDto>
    {
        public int OfferId { get; set; }
        public string HubCode { get; set; }
        public string Title { get; set; }
        public int MaxParticipants { get; set; }
        public bool IsPrivate { get; set; } = false;
        public string MeetupLocation { get; set; } = string.Empty;
        public DateTime? MeetupDate { get; set; }
        public string Notes { get; set; } = string.Empty;
        public int GovernorateId { get; set; }
        public int? CityId { get; set; }
        public int CreatorId { get; set; }
    }
}
