using MediatR;
using DealHub.Application.Dtos.Responses.Offers;

namespace DealHub.Application.Queries.Offers
{
    public class GetOfferByIdQuery : IRequest<OfferDetailsDto?>
    {
        public int OfferId { get; set; }
    }
}
