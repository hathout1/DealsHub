using System.Text.Json.Serialization;
using DealHub.Domain.Enums;

namespace DealHub.Application.Dtos.Responses.Reports
{
    public class ReportDto
    {
        [JsonPropertyName("id")]
        public int Id { get; set; }

        [JsonPropertyName("reporterUserId")]
        public int ReporterUserId { get; set; }

        [JsonPropertyName("reporterName")]
        public string ReporterName { get; set; }

        [JsonPropertyName("reporter")]
        public ReportUserDto Reporter { get; set; }

        [JsonPropertyName("reportedUserId")]
        public int ReportedUserId { get; set; }

        [JsonPropertyName("reportedName")]
        public string ReportedName { get; set; }

        [JsonPropertyName("reported")]
        public ReportUserDto Reported { get; set; }

        [JsonPropertyName("reason")]
        public string Reason { get; set; }

        [JsonPropertyName("screenshotUrl")]
        public string ScreenshotUrl { get; set; }

        [JsonPropertyName("hubCode")]
        public string HubCode { get; set; }

        [JsonPropertyName("messageId")]
        public int? MessageId { get; set; }

        [JsonPropertyName("status")]
        public ReportStatus Status { get; set; }

        [JsonPropertyName("adminNotes")]
        public string AdminNotes { get; set; }

        [JsonPropertyName("createdAt")]
        public DateTime CreatedAt { get; set; }

        [JsonPropertyName("resolvedAt")]
        public DateTime? ResolvedAt { get; set; }

        [JsonPropertyName("resolvedByAdminId")]
        public int? ResolvedByAdminId { get; set; }
    }

    public class ReportUserDto
    {
        [JsonPropertyName("id")]
        public int Id { get; set; }

        [JsonPropertyName("email")]
        public string Email { get; set; }

        [JsonPropertyName("fullName")]
        public string FullName { get; set; }

        [JsonPropertyName("profileImageUrl")]
        public string ProfileImageUrl { get; set; }
    }
}
