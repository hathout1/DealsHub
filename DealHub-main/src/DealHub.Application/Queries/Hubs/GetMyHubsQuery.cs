using MediatR;
using DealHub.Application.Dtos.Common;
using DealHub.Application.Dtos.Responses.Hubs;

namespace DealHub.Application.Queries.Hubs
{
    public class GetMyHubsQuery : IRequest<PagedResult<MyHubDto>>
    {
        public int UserId { get; set; }
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 20;
    }
}
