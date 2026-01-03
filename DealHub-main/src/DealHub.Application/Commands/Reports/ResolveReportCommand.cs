using DealHub.Application.Dtos.Responses.Reports;
using MediatR;

namespace DealHub.Application.Commands.Reports
{
    public class ResolveReportCommand : IRequest<ReportDto>
    {
        public int ReportId { get; set; }
        public string Action { get; set; }
        public string AdminNotes { get; set; }
        public string SuspensionReason { get; set; }
        public int AdminUserId { get; set; }
    }
}
