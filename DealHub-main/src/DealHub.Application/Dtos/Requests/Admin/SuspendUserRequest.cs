namespace DealHub.Application.DTOs.Requests.Admin
{
    /// <summary>
    /// Request to suspend a user
    /// </summary>
    public class SuspendUserRequest
    {
        /// <summary>
        /// Reason for suspending the user
        /// </summary>
        public string? Reason { get; set; }
    }
}
