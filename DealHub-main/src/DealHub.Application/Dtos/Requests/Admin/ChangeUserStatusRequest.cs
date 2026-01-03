using System.ComponentModel.DataAnnotations;

namespace DealHub.Application.DTOs.Requests.Admin
{
    public class ChangeUserStatusRequest
    {
        /// <summary>
        /// User status: Active, Suspended, Deleted
        /// </summary>
        [Required]
        public string Status { get; set; } = string.Empty;

        /// <summary>
        /// Optional reason for status change
        /// </summary>
        public string? Reason { get; set; }
    }
}
