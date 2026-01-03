namespace DealHub.Application.Dtos.Requests.Hubs
{
    /// <summary>
    /// DTO for rejecting a participant's join request
    /// </summary>
    public class RejectParticipantDto
    {
        public string? Reason { get; set; }
    }
}
