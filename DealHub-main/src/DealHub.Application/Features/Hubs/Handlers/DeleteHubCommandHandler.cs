using MediatR;
using DealHub.Application.Commands.Hubs;
using DealHub.Domain.Entities;
using DealHub.Domain.Common;
using HubEntity = DealHub.Domain.Entities.DealHub;

namespace DealHub.Application.Features.Hubs.Handlers
{
    public class DeleteHubCommandHandler : IRequestHandler<DeleteHubCommand, bool>
    {
        private readonly IGenericRepository<HubEntity> _hubRepository;
        private readonly IUnitOfWork _unitOfWork;

        public DeleteHubCommandHandler(
            IGenericRepository<HubEntity> hubRepository,
            IUnitOfWork unitOfWork)
        {
            _hubRepository = hubRepository;
            _unitOfWork = unitOfWork;
        }

        public async Task<bool> Handle(DeleteHubCommand request, CancellationToken cancellationToken)
        {
            var hubs = await _hubRepository.GetAllAsync();
            
            // Try to find hub by code first, then by ID (for flexibility)
            var hub = hubs.FirstOrDefault(h => h.HubCode == request.HubCode);
            if (hub == null && int.TryParse(request.HubCode, out var hubId))
            {
                hub = hubs.FirstOrDefault(h => h.Id == hubId);
            }

            if (hub == null)
                throw new KeyNotFoundException($"Hub with code {request.HubCode} not found");

            // Only creator can delete
            if (hub.CreatedByUserId != request.UserId)
                throw new UnauthorizedAccessException("Only hub creator can delete");

            // Soft delete
            hub.IsDeleted = true;
            _hubRepository.Update(hub);

            // Save changes
            await _unitOfWork.SaveChangesAsync();

            return true;
        }
    }
}
