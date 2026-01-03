using MediatR;
using DealHub.Application.Dtos.Responses.Hubs;

namespace DealHub.Application.Commands.Hubs
{
    public class UpdateHubCommand : IRequest<HubDetailsDto>
    {
        public string HubCode { get; set; }
        public string Title { get; set; }
        public int MaxParticipants { get; set; }
        public string MeetupLocation { get; set; }
        public DateTime? MeetupDate { get; set; }
        public string Notes { get; set; }
        public int UserId { get; set; }
    }
}
