using MediatR;
using DealHub.Application.Commands.Hubs;
using DealHub.Application.Interfaces.Services;
using DealHub.Domain.Entities;
using DealHub.Domain.Common;
using DealHub.Domain.Enums;
using HubEntity = DealHub.Domain.Entities.DealHub;

namespace DealHub.Application.Features.Hubs.Handlers
{
    public class DeleteMessageCommandHandler : IRequestHandler<DeleteMessageCommand, bool>
    {
        private readonly IGenericRepository<HubEntity> _hubRepository;
        private readonly IGenericRepository<HubParticipant> _participantRepository;
        private readonly IGenericRepository<HubMessage> _messageRepository;
        private readonly IHubNotificationService _hubNotificationService;
        private readonly IUnitOfWork _unitOfWork;

        public DeleteMessageCommandHandler(
            IGenericRepository<HubEntity> hubRepository,
            IGenericRepository<HubParticipant> participantRepository,
            IGenericRepository<HubMessage> messageRepository,
            IHubNotificationService hubNotificationService,
            IUnitOfWork unitOfWork)
        {
            _hubRepository = hubRepository;
            _participantRepository = participantRepository;
            _messageRepository = messageRepository;
            _hubNotificationService = hubNotificationService;
            _unitOfWork = unitOfWork;
        }

        public async Task<bool> Handle(DeleteMessageCommand request, CancellationToken cancellationToken)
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

            // Find the message by querying repository
            var allMessages = await _messageRepository.GetAllAsync();
            var message = allMessages.FirstOrDefault(m => m.HubId == hub.Id && m.Id == request.MessageId);
            if (message == null)
                throw new KeyNotFoundException("Message not found");

            // Check if user is the message owner or the hub owner
            var allParticipants = await _participantRepository.GetAllAsync();
            var isOwner = allParticipants.Any(p => p.HubId == hub.Id && p.UserId == request.UserId && p.IsOwner);
            var isMessageOwner = message.UserId == request.UserId;

            if (!isMessageOwner && !isOwner)
                throw new UnauthorizedAccessException("You can only delete your own messages (or all messages if you're the hub owner)");

            var messageId = message.Id;

            // Soft delete the message (using ISoftDeletable)
            _messageRepository.Remove(message);

            // Save changes
            await _unitOfWork.SaveChangesAsync();

            // Broadcast deletion to all participants
            await _hubNotificationService.BroadcastMessageDeletedAsync(request.HubCode, messageId);

            return true;
        }
    }
}
