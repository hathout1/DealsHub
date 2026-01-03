using System.ComponentModel.DataAnnotations;

namespace DealHub.Application.DTOs.Requests.Admin
{
    public class ChangeOfferStatusRequest
    {
        /// <summary>
        /// Offer status: Draft, Active, Expired, Cancelled
        /// </summary>
        [Required]
        public string Status { get; set; } = string.Empty;

        /// <summary>
        /// Optional reason for status change (e.g., rejection reason)
        /// </summary>
        public string? Reason { get; set; }
    }
}
