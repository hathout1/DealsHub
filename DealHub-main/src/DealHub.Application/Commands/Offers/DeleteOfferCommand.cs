using MediatR;

namespace DealHub.Application.Commands.Offers
{
    public class DeleteOfferCommand : IRequest<bool>
    {
        public int OfferId { get; set; }
        public int UserId { get; set; }
    }
}
