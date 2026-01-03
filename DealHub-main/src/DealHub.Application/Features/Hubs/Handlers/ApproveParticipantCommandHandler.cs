using MediatR;
using DealHub.Application.Commands.Hubs;
using DealHub.Application.Dtos.Responses.Hubs;
using DealHub.Application.Interfaces.Services;
using DealHub.Domain.Entities;
using DealHub.Domain.Common;
using DealHub.Domain.Enums;
using HubEntity = DealHub.Domain.Entities.DealHub;

namespace DealHub.Application.Features.Hubs.Handlers
{
    public class ApproveParticipantCommandHandler : IRequestHandler<ApproveParticipantCommand, HubParticipantDto>
    {
        private readonly IGenericRepository<HubEntity> _hubRepository;
        private readonly IGenericRepository<HubParticipant> _participantRepository;
        private readonly IHubNotificationService _hubNotificationService;
        private readonly IUnitOfWork _unitOfWork;

        public ApproveParticipantCommandHandler(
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

        public async Task<HubParticipantDto> Handle(ApproveParticipantCommand request, CancellationToken cancellationToken)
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
                    throw new UnauthorizedAccessException("Only the hub owner or admin can approve participants");
            }

            // Find the pending participant
            var participant = hubParticipants.FirstOrDefault(p => 
                p.UserId == request.ParticipantUserId && 
                p.Status == ParticipantStatus.Pending);

            if (participant == null)
                throw new KeyNotFoundException("Pending participant not found");

            // Check if hub is full
            if (hub.CurrentParticipants >= hub.MaxParticipants)
                throw new InvalidOperationException("Hub is full. Cannot approve more participants.");

            // Approve the participant
            participant.Status = ParticipantStatus.Active;
            participant.JoinedAt = DateTime.UtcNow;
            participant.ApprovedAt = DateTime.UtcNow;
            _participantRepository.Update(participant);

            // Increment participant count
            hub.CurrentParticipants++;
            _hubRepository.Update(hub);

            // Save all changes
            await _unitOfWork.SaveChangesAsync();

            var userName = participant.User != null ? $"{participant.User.FirstName} {participant.User.LastName}" : "Unknown";

            // Notify the approved user
            await _hubNotificationService.NotifyApprovalAsync(request.HubCode, request.ParticipantUserId, hub.Title);

            // Notify all participants that a new user joined
            await _hubNotificationService.NotifyUserJoinedAsync(
                request.HubCode, 
                request.ParticipantUserId, 
                userName, 
                participant.User?.ProfileImageUrl);

            return new HubParticipantDto
            {
                UserId = participant.UserId,
                UserName = userName,
                ProfileImageUrl = participant.User?.ProfileImageUrl,
                IsOwner = participant.IsOwner,
                Status = participant.Status,
                JoinedAt = participant.JoinedAt
            };
        }
    }
}
