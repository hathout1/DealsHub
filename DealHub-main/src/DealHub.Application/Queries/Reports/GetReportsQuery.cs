using DealHub.Application.Dtos.Responses.Reports;
using DealHub.Application.Features.Reports.Handlers;
using DealHub.Domain.Enums;
using MediatR;

namespace DealHub.Application.Queries.Reports
{
    public class GetReportsQuery : IRequest<PaginatedReportsResponse>
    {
        public ReportStatus? Status { get; set; }
        public int? Page { get; set; }
        public int? PageSize { get; set; }
    }
}
