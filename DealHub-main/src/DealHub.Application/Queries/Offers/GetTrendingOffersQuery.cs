using MediatR;
using DealHub.Application.Dtos.Responses.Offers;

namespace DealHub.Application.Queries.Offers
{
    public class GetTrendingOffersQuery : IRequest<List<TrendingOfferDto>>
    {
        public int Limit { get; set; } = 10;
        public int? GovernorateId { get; set; }
        public int? CityId { get; set; }
        public int? CategoryId { get; set; }
    }
}
