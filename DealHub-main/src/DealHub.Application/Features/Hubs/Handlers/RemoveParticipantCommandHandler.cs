using MediatR;
using DealHub.Application.Commands.Hubs;
using DealHub.Application.Interfaces.Services;
using DealHub.Domain.Entities;
using DealHub.Domain.Common;
using DealHub.Domain.Enums;
using HubEntity = DealHub.Domain.Entities.DealHub;

namespace DealHub.Application.Features.Hubs.Handlers
{
    public class RemoveParticipantCommandHandler : IRequestHandler<RemoveParticipantCommand, bool>
    {
        private readonly IGenericRepository<HubEntity> _hubRepository;
        private readonly IGenericRepository<HubParticipant> _participantRepository;
        private readonly IHubNotificationService _hubNotificationService;
        private readonly IUnitOfWork _unitOfWork;

        public RemoveParticipantCommandHandler(
            IGenericRepository<HubEntity> hubRepository,
            IGenericRepository<HubParticipant> participantRepository,
            IHubNotificationService hubNotificationService,
            IUnitOfWork unitOfWork)
        {
            _hubRepository = hubRepository;
            _participantRepository = participantRepository;
            _hubNotificationService = hubNotificationService;
            _unitOfWork = unitOfWork;
        }

        public async Task<bool> Handle(RemoveParticipantCommand request, CancellationToken cancellationToken)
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

            // Get all participants for this hub from repository
            var allParticipants = await _participantRepository.GetAllAsync();
            var hubParticipants = allParticipants.Where(p => p.HubId == hub.Id).ToList();

            // Verify requester is the hub owner OR is an admin
            if (!request.IsAdmin)
            {
                var ownerParticipant = hubParticipants.FirstOrDefault(p => p.UserId == request.RequestingUserId && p.IsOwner);
                if (ownerParticipant == null)
                    throw new UnauthorizedAccessException("Only the hub owner or admin can remove participants");
            }

            // Find the active participant to remove
            var participant = hubParticipants.FirstOrDefault(p => 
                p.UserId == request.ParticipantUserId && 
                p.Status == ParticipantStatus.Active);

            if (participant == null)
                throw new KeyNotFoundException("Active participant not found");

            // Cannot remove self (owner)
            if (participant.IsOwner)
                throw new InvalidOperationException("Hub owner cannot be removed");

            var userName = participant.User != null ? $"{participant.User.FirstName} {participant.User.LastName}" : "Unknown";

            // Remove (kick) the participant
            participant.Status = ParticipantStatus.Removed;
            participant.LeftAt = DateTime.UtcNow;
            _participantRepository.Update(participant);

            // Decrement participant count
            hub.CurrentParticipants = Math.Max(0, hub.CurrentParticipants - 1);
            _hubRepository.Update(hub);

            // Save all changes
            await _unitOfWork.SaveChangesAsync();

            // Notify the removed user
            await _hubNotificationService.NotifyRemovedAsync(
                request.HubCode, 
                request.ParticipantUserId, 
                hub.Title, 
                request.Reason);

            // Notify remaining participants that user was removed
            await _hubNotificationService.NotifyUserLeftAsync(request.HubCode, request.ParticipantUserId, userName);

            return true;
        }
    }
}
