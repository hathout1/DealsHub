using DealHub.Domain.Common;
using DealHub.Domain.Enums;

namespace DealHub.Domain.Entities
{
    public class UserReport : BaseEntity
    {
        public int ReporterUserId { get; set; }
        public int ReportedUserId { get; set; }
        public string Reason { get; set; } = string.Empty;
        public string ScreenshotUrl { get; set; } = string.Empty;
        public string HubCode { get; set; } = string.Empty;
        public int? MessageId { get; set; }
        public ReportStatus Status { get; set; } = ReportStatus.Open;
        public string AdminNotes { get; set; } = string.Empty;
        public DateTime? ResolvedAt { get; set; }
        public int? ResolvedByAdminId { get; set; }
    }
}
