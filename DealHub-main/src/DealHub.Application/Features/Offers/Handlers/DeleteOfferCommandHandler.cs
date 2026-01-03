using MediatR;
using DealHub.Application.Commands.Offers;
using DealHub.Domain.Entities;
using DealHub.Domain.Common;
using DealHub.Domain.Enums;

namespace DealHub.Application.Features.Offers.Handlers
{
    public class DeleteOfferCommandHandler : IRequestHandler<DeleteOfferCommand, bool>
    {
        private readonly IGenericRepository<Offer> _offerRepository;
        private readonly IGenericRepository<DealHub.Domain.Entities.DealHub> _hubRepository;
        private readonly IUnitOfWork _unitOfWork;

        public DeleteOfferCommandHandler(
            IGenericRepository<Offer> offerRepository,
            IGenericRepository<DealHub.Domain.Entities.DealHub> hubRepository,
            IUnitOfWork unitOfWork)
        {
            _offerRepository = offerRepository;
            _hubRepository = hubRepository;
            _unitOfWork = unitOfWork;
        }

        public async Task<bool> Handle(DeleteOfferCommand request, CancellationToken cancellationToken)
        {
            // Find the offer
            var offers = await _offerRepository.FindAsync(o => o.Id == request.OfferId && !o.IsDeleted);
            var offer = offers.FirstOrDefault();

            if (offer == null)
            {
                throw new KeyNotFoundException($"Offer with ID {request.OfferId} not found");
            }

            // Verify ownership
            if (offer.CreatedByUserId != request.UserId)
            {
                throw new UnauthorizedAccessException("You can only delete your own offers");
            }

            // Check for active hubs
            var activeHubCount = await _hubRepository.CountAsync(h => 
                h.OfferId == request.OfferId && 
                !h.IsDeleted && 
                (h.Status == HubStatus.Open || h.Status == HubStatus.InProgress));

            if (activeHubCount > 0)
            {
                throw new InvalidOperationException($"Cannot delete offer: {activeHubCount} active hub(s) exist. Close or cancel all hubs first.");
            }

            // Soft delete the offer
            offer.IsDeleted = true;
            offer.DeletedAt = DateTime.UtcNow;
            offer.DeletedByUserId = request.UserId;
            offer.Status = OfferStatus.Inactive;

            _offerRepository.Update(offer);

            // Save changes
            await _unitOfWork.SaveChangesAsync();

            return true;
        }
    }
}
