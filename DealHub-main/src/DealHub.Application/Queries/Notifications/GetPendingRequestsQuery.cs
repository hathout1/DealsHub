using DealHub.Application.Dtos.Common;
using DealHub.Application.Dtos.Responses.Notifications;
using MediatR;

namespace DealHub.Application.Queries.Notifications
{
    public class GetPendingRequestsQuery : IRequest<PagedResult<PendingHubRequestDto>>
    {
        public int UserId { get; set; }
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 20;
    }
}
