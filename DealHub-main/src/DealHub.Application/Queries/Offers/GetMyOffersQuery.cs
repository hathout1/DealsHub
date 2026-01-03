using MediatR;
using DealHub.Application.Dtos.Common;
using DealHub.Application.Dtos.Responses.Offers;

namespace DealHub.Application.Queries.Offers
{
    public class GetMyOffersQuery : IRequest<PaginatedResult<OfferDto>>
    {
        public int UserId { get; set; }
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 10;
        public string? Status { get; set; } // All, PendingApproval, Active, Rejected, Inactive
        public string SortBy { get; set; } = "CreatedAt";
        public string SortDirection { get; set; } = "desc";
    }
}
