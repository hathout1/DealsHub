using MediatR;
using DealHub.Application.Commands.Hubs;
using DealHub.Application.Dtos.Responses.Hubs;
using DealHub.Application.Interfaces.Services;
using DealHub.Domain.Entities;
using DealHub.Domain.Common;
using DealHub.Domain.Enums;
using Microsoft.AspNetCore.Identity;
using HubEntity = DealHub.Domain.Entities.DealHub;

namespace DealHub.Application.Features.Hubs.Handlers
{
    public class EditMessageCommandHandler : IRequestHandler<EditMessageCommand, HubMessageDto>
    {
        private readonly IGenericRepository<HubEntity> _hubRepository;
        private readonly IGenericRepository<HubMessage> _messageRepository;
        private readonly IHubNotificationService _hubNotificationService;
        private readonly IUnitOfWork _unitOfWork;
        private readonly UserManager<ApplicationUser> _userManager;

        public EditMessageCommandHandler(
            IGenericRepository<HubEntity> hubRepository,
            IGenericRepository<HubMessage> messageRepository,
            IHubNotificationService hubNotificationService,
            IUnitOfWork unitOfWork,
            UserManager<ApplicationUser> userManager)
        {
            _hubRepository = hubRepository;
            _messageRepository = messageRepository;
            _hubNotificationService = hubNotificationService;
            _unitOfWork = unitOfWork;
            _userManager = userManager;
        }

        public async Task<HubMessageDto> Handle(EditMessageCommand request, CancellationToken cancellationToken)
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

            // Verify user owns the message
            if (message.UserId != request.UserId)
                throw new UnauthorizedAccessException("You can only edit your own messages");

            // Validate new message
            if (string.IsNullOrWhiteSpace(request.NewMessageText))
                throw new ArgumentException("Message cannot be empty");

            // Update the message
            message.MessageText = request.NewMessageText.Trim();
            message.EditedAt = DateTime.UtcNow;
            _messageRepository.Update(message);

            // Save changes
            await _unitOfWork.SaveChangesAsync();

            // Broadcast edit to all participants
            await _hubNotificationService.BroadcastMessageEditedAsync(
                request.HubCode, 
                message.Id, 
                message.MessageText, 
                message.EditedAt.Value);

            // Get user info for response
            var user = await _userManager.FindByIdAsync(message.UserId.ToString());
            var userName = user != null ? $"{user.FirstName} {user.LastName}" : "Unknown";

            // Return DTO
            return new HubMessageDto
            {
                Id = message.Id,
                UserId = message.UserId,
                UserName = userName,
                ProfileImageUrl = user?.ProfileImageUrl,
                Content = message.MessageText,
                AttachmentUrl = message.AttachmentUrl,
                SentAt = message.SentAt,
                EditedAt = message.EditedAt,
                Type = message.MessageType,
                IsOwnMessage = true
            };
        }
    }
}
