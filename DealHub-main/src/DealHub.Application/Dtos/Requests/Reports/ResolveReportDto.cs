using System.ComponentModel.DataAnnotations;

namespace DealHub.Application.Dtos.Requests.Reports
{
    public class ResolveReportDto
    {
        [Required]
        [RegularExpression("suspend|dismiss", ErrorMessage = "Action must be 'suspend' or 'dismiss'")]
        public string Action { get; set; }

        [StringLength(1000)]
        public string AdminNotes { get; set; }

        // Suspension reason overrides report reason when suspending
        [StringLength(500)]
        public string SuspensionReason { get; set; }
    }
}
