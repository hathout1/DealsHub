using MediatR;
using DealHub.Application.Dtos.Common;
using DealHub.Application.Dtos.Responses.Offers;
using DealHub.Application.Dtos.Requests.Offers;

namespace DealHub.Application.Queries.Offers
{
    public class GetOffersQuery : IRequest<PaginatedResult<OfferDto>>
    {
        public OfferFilterDto Filter { get; set; }

        public GetOffersQuery(OfferFilterDto filter)
        {
            Filter = filter;
        }

        public GetOffersQuery() { }
    }
}
