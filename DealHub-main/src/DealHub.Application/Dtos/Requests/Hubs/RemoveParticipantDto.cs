namespace DealHub.Application.Dtos.Requests.Hubs
{
    /// <summary>
    /// DTO for removing (kicking) a participant from a hub
    /// </summary>
    public class RemoveParticipantDto
    {
        public string? Reason { get; set; }
    }
}
