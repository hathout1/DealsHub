using DealHub.Application.Dtos.Responses.Reports;
using MediatR;

namespace DealHub.Application.Commands.Reports
{
    public class CreateReportCommand : IRequest<ReportDto>
    {
        public int ReporterUserId { get; set; }
        public int ReportedUserId { get; set; }
        public string Reason { get; set; }
        public string ScreenshotUrl { get; set; }
        public string HubCode { get; set; }
        public int? MessageId { get; set; }
    }
}
