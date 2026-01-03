using MediatR;
using DealHub.Application.Commands.Hubs;
using DealHub.Application.Interfaces.Services;
using DealHub.Domain.Entities;
using DealHub.Domain.Common;
using DealHub.Domain.Enums;
using Microsoft.AspNetCore.Identity;
using HubEntity = DealHub.Domain.Entities.DealHub;

namespace DealHub.Application.Features.Hubs.Handlers
{
    public class LeaveHubCommandHandler : IRequestHandler<LeaveHubCommand, bool>
    {
        private readonly IGenericRepository<HubEntity> _hubRepository;
        private readonly IGenericRepository<HubParticipant> _participantRepository;
        private readonly IGenericRepository<Notification> _notificationRepository;
        private readonly IHubNotificationService _hubNotificationService;
        private readonly IUnitOfWork _unitOfWork;
        private readonly UserManager<ApplicationUser> _userManager;

        public LeaveHubCommandHandler(
            IGenericRepository<HubEntity> hubRepository,
            IGenericRepository<HubParticipant> participantRepository,
            IGenericRepository<Notification> notificationRepository,
            IHubNotificationService hubNotificationService,
            IUnitOfWork unitOfWork,
            UserManager<ApplicationUser> userManager)
        {
            _hubRepository = hubRepository;
            _participantRepository = participantRepository;
            _notificationRepository = notificationRepository;
            _hubNotificationService = hubNotificationService;
            _unitOfWork = unitOfWork;
            _userManager = userManager;
        }

        public async Task<bool> Handle(LeaveHubCommand request, CancellationToken cancellationToken)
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

            // Find participant by querying repository directly (not navigation property)
            var allParticipants = await _participantRepository.GetAllAsync();
            var participant = allParticipants.FirstOrDefault(p => 
                p.HubId == hub.Id &&
                p.UserId == request.UserId && 
                (p.Status == ParticipantStatus.Active || p.Status == ParticipantStatus.Pending));
            
            if (participant == null)
                throw new InvalidOperationException("User is not a participant or pending member of this hub");

            // Creator cannot leave (must delete hub instead)
            if (participant.IsOwner)
                throw new InvalidOperationException("Hub creator cannot leave. Delete the hub instead.");

            var wasActive = participant.Status == ParticipantStatus.Active;

            // Get user info using UserManager
            var leavingUser = await _userManager.FindByIdAsync(request.UserId.ToString());
            var userName = leavingUser != null 
                ? $"{leavingUser.FirstName} {leavingUser.LastName}" 
                : $"User {request.UserId}";

            // Update participant status to Left
            participant.Status = ParticipantStatus.Left;
            participant.LeftAt = DateTime.UtcNow;
            _participantRepository.Update(participant);

            // Only decrement participant count if they were active (not pending)
            if (wasActive)
            {
                hub.CurrentParticipants = Math.Max(0, hub.CurrentParticipants - 1);
                _hubRepository.Update(hub);
            }

            // Save all changes to the database
            await _unitOfWork.SaveChangesAsync();

            // Notify remaining participants that user left (after successful save)
            if (wasActive)
            {
                await _hubNotificationService.NotifyUserLeftAsync(request.HubCode, request.UserId, userName);
                
                // Notify hub owner about the user leaving
                var ownerParticipant = allParticipants.FirstOrDefault(p => p.HubId == hub.Id && p.IsOwner);
                if (ownerParticipant != null && ownerParticipant.UserId != request.UserId)
                {
                    var notification = new Notification
                    {
                        UserId = ownerParticipant.UserId,
                        Title = "User Left Hub",
                        Message = $"{userName} has left your hub '{hub.Title}'",
                        Type = NotificationType.ParticipantLeft,
                        RelatedEntityType = "Hub",
                        RelatedEntityId = hub.Id,
                        ActionUrl = $"/hubs/{hub.HubCode}",
                        IsRead = false,
                        CreatedAt = DateTime.UtcNow
                    };
                    await _notificationRepository.AddAsync(notification);
                    await _unitOfWork.SaveChangesAsync();

                    // Send real-time notification to owner
                    await _hubNotificationService.SendNewNotificationAsync(ownerParticipant.UserId, new
                    {
                        id = notification.Id,
                        type = notification.Type.ToString(),
                        title = notification.Title,
                        message = notification.Message,
                        relatedEntityType = notification.RelatedEntityType,
                        relatedEntityId = notification.RelatedEntityId,
                        actionUrl = notification.ActionUrl,
                        isRead = false,
                        createdAt = notification.CreatedAt
                    });

                    // Update unread count
                    var unreadCount = await _notificationRepository.CountAsync(n => 
                        n.UserId == ownerParticipant.UserId && !n.IsRead);
                    await _hubNotificationService.SendUnreadCountUpdateAsync(ownerParticipant.UserId, unreadCount);
                }
                
                // Notify admins about the user leaving
                await NotifyAdminsAsync(userName, hub.Title, "left");
            }

            return true;
        }

        private async Task NotifyAdminsAsync(string userName, string hubTitle, string action)
        {
            try
            {
                // Get all users in Admin role
                var adminUsers = await _userManager.GetUsersInRoleAsync("Admin");
                
                foreach (var admin in adminUsers)
                {
                    var notification = new Notification
                    {
                        UserId = admin.Id,
                        Title = "Hub Activity",
                        Message = $"{userName} {action} hub '{hubTitle}'",
                        Type = NotificationType.System,
                        RelatedEntityType = "Hub",
                        RelatedEntityId = 0,
                        ActionUrl = "/admin/hubs",
                        IsRead = false,
                        CreatedAt = DateTime.UtcNow
                    };
                    await _notificationRepository.AddAsync(notification);
                    
                    // Send real-time notification
                    await _hubNotificationService.SendNewNotificationAsync(admin.Id, new
                    {
                        id = notification.Id,
                        type = notification.Type.ToString(),
                        title = notification.Title,
                        message = notification.Message,
                        relatedEntityType = notification.RelatedEntityType,
                        relatedEntityId = notification.RelatedEntityId,
                        actionUrl = notification.ActionUrl,
                        isRead = false,
                        createdAt = notification.CreatedAt
                    });
                }
                
                if (adminUsers.Any())
                {
                    await _unitOfWork.SaveChangesAsync();
                    
                    // Update unread count for all admins
                    foreach (var admin in adminUsers)
                    {
                        var unreadCount = await _notificationRepository.CountAsync(n => 
                            n.UserId == admin.Id && !n.IsRead);
                        await _hubNotificationService.SendUnreadCountUpdateAsync(admin.Id, unreadCount);
                    }
                }
            }
            catch (Exception)
            {
                // Don't fail the operation if admin notification fails
            }
        }
    }
}
