namespace DealHub.Application.DTOs.Requests.Admin
{
    /// <summary>
    /// Request to cancel a hub
    /// </summary>
    public class CancelHubRequest
    {
        /// <summary>
        /// Reason for cancelling the hub
        /// </summary>
        public string? Reason { get; set; }
    }
}
