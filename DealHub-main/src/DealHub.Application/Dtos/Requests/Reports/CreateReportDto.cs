using System.ComponentModel.DataAnnotations;

namespace DealHub.Application.Dtos.Requests.Reports
{
    public class CreateReportDto
    {
        [Required]
        public int ReportedUserId { get; set; }

        [Required]
        [StringLength(1000)]
        public string Reason { get; set; }

        [StringLength(500)]
        public string ScreenshotUrl { get; set; }

        [StringLength(50)]
        public string HubCode { get; set; }

        public int? MessageId { get; set; }
    }
}
