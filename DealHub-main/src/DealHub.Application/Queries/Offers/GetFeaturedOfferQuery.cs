using MediatR;
using DealHub.Application.Dtos.Responses.Offers;

namespace DealHub.Application.Queries.Offers
{
    public class GetFeaturedOfferQuery : IRequest<OfferDetailDto>
    {
    }
}
