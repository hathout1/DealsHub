using DealHub.Application.Dtos.Responses.Reports;
using MediatR;

namespace DealHub.Application.Queries.Reports
{
    public class GetReportByIdQuery : IRequest<ReportDto>
    {
        public int ReportId { get; set; }
    }
}
