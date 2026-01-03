using DealHub.Domain.Enums;

namespace DealHub.Application.Dtos.Responses.Hubs
{
    public class HubJoinResultDto
    {
        public string HubCode { get; set; } = string.Empty;
        public string HubTitle { get; set; } = string.Empty;
        public ParticipantStatus Status { get; set; }
        public bool IsPending { get; set; }
        public string Message { get; set; } = string.Empty;
    }
}
