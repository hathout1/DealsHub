using MediatR;
using DealHub.Application.Commands.Hubs;
using DealHub.Application.Dtos.Responses.Hubs;
using DealHub.Domain.Entities;
using DealHub.Domain.Common;
using DealHub.Domain.Enums;
using Microsoft.AspNetCore.Identity;
using DealHub.Application.Interfaces.Services;
using HubEntity = DealHub.Domain.Entities.DealHub;

namespace DealHub.Application.Features.Hubs.Handlers
{
    public class SendMessageCommandHandler : IRequestHandler<SendMessageCommand, HubMessageDto>
    {
        private readonly IGenericRepository<HubEntity> _hubRepository;
        private readonly IGenericRepository<HubParticipant> _participantRepository;
        private readonly IGenericRepository<HubMessage> _messageRepository;
        private readonly IHubNotificationService _hubNotificationService;
        private readonly IUnitOfWork _unitOfWork;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IUserStatusGuard _userStatusGuard;

        public SendMessageCommandHandler(
            IGenericRepository<HubEntity> hubRepository,
            IGenericRepository<HubParticipant> participantRepository,
            IGenericRepository<HubMessage> messageRepository,
            IHubNotificationService hubNotificationService,
            IUnitOfWork unitOfWork,
            UserManager<ApplicationUser> userManager,
            IUserStatusGuard userStatusGuard)
        {
            _hubRepository = hubRepository;
            _participantRepository = participantRepository;
            _messageRepository = messageRepository;
            _hubNotificationService = hubNotificationService;
            _unitOfWork = unitOfWork;
            _userManager = userManager;
            _userStatusGuard = userStatusGuard;
        }

        public async Task<HubMessageDto> Handle(SendMessageCommand request, CancellationToken cancellationToken)
        {
            // Block suspended/inactive users
            await _userStatusGuard.EnsureActiveUser(request.UserId);

            var hubs = await _hubRepository.GetAllAsync();
            
            // Support lookup by both HubCode (string) and Id (numeric)
            HubEntity? hub;
            if (int.TryParse(request.HubCode, out var hubId))
            {
                hub = hubs.FirstOrDefault(h => h.Id == hubId) 
                    ?? hubs.FirstOrDefault(h => h.HubCode == request.HubCode);
            }
            else
            {
                hub = hubs.FirstOrDefault(h => h.HubCode == request.HubCode);
            }

            if (hub == null)
                throw new KeyNotFoundException($"Hub with code/id {request.HubCode} not found");

            // Verify user is the owner OR an active participant
            var isOwner = hub.CreatedByUserId == request.UserId;
            
            var allParticipants = await _participantRepository.GetAllAsync();
            var participant = allParticipants.FirstOrDefault(p => 
                p.HubId == hub.Id &&
                p.UserId == request.UserId && 
                p.Status == ParticipantStatus.Active);

            if (!isOwner && participant == null)
                throw new UnauthorizedAccessException("Only active participants can send messages");

            // Validate message
            if (string.IsNullOrWhiteSpace(request.MessageText) && string.IsNullOrWhiteSpace(request.AttachmentUrl))
                throw new ArgumentException("Message cannot be empty");

            // Create the message with explicit UTC datetime
            var message = new HubMessage
            {
                HubId = hub.Id,
                UserId = request.UserId,
                MessageText = request.MessageText?.Trim() ?? string.Empty,
                MessageType = request.MessageType,
                AttachmentUrl = request.AttachmentUrl ?? string.Empty,
                SentAt = DateTime.SpecifyKind(DateTime.UtcNow, DateTimeKind.Utc)
            };

            await _messageRepository.AddAsync(message);
            
            // Save to database
            await _unitOfWork.SaveChangesAsync();

            // Get user info for the response
            var user = await _userManager.FindByIdAsync(request.UserId.ToString());
            var userName = user != null ? $"{user.FirstName} {user.LastName}" : "Unknown";
            var profileImageUrl = user?.ProfileImageUrl;

            // Build DTO
            var messageDto = new HubMessageDto
            {
                Id = message.Id,
                UserId = message.UserId,
                UserName = userName,
                ProfileImageUrl = profileImageUrl,
                Content = message.MessageText,
                AttachmentUrl = message.AttachmentUrl,
                SentAt = message.SentAt,
                Type = message.MessageType,
                IsOwnMessage = true  // Sender's own message
            };

            // Broadcast to all participants via SignalR
            await _hubNotificationService.BroadcastMessageAsync(hub.HubCode, messageDto);

            return messageDto;
        }
    }
}
