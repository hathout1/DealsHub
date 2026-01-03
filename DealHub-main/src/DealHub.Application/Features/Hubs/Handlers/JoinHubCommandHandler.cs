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
    public class JoinHubCommandHandler : IRequestHandler<JoinHubCommand, HubJoinResultDto>
    {
        private readonly IGenericRepository<HubEntity> _hubRepository;
        private readonly IGenericRepository<HubParticipant> _participantRepository;
        private readonly IGenericRepository<Notification> _notificationRepository;
        private readonly IHubNotificationService _hubNotificationService;
        private readonly IUnitOfWork _unitOfWork;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IUserStatusGuard _userStatusGuard;

        public JoinHubCommandHandler(
            IGenericRepository<HubEntity> hubRepository,
            IGenericRepository<HubParticipant> participantRepository,
            IGenericRepository<Notification> notificationRepository,
            IHubNotificationService hubNotificationService,
            IUnitOfWork unitOfWork,
            UserManager<ApplicationUser> userManager,
            IUserStatusGuard userStatusGuard)
        {
            _hubRepository = hubRepository;
            _participantRepository = participantRepository;
            _notificationRepository = notificationRepository;
            _hubNotificationService = hubNotificationService;
            _unitOfWork = unitOfWork;
            _userManager = userManager;
            _userStatusGuard = userStatusGuard;
        }

        public async Task<HubJoinResultDto> Handle(JoinHubCommand request, CancellationToken cancellationToken)
        {
            // Block suspended/inactive users
            await _userStatusGuard.EnsureActiveUser(request.UserId);

            var hubs = await _hubRepository.GetAllAsync();
            
            // Try to find hub by code first, then by ID (for flexibility)
            var hub = hubs.FirstOrDefault(h => h.HubCode == request.HubCode);
            if (hub == null && int.TryParse(request.HubCode, out var hubId))
            {
                hub = hubs.FirstOrDefault(h => h.Id == hubId);
            }

            if (hub == null)
                throw new KeyNotFoundException($"Hub with code {request.HubCode} not found");

            // Check if user is an admin - admins can view hubs invisibly without joining
            var user = await _userManager.FindByIdAsync(request.UserId.ToString());
            if (user != null && await _userManager.IsInRoleAsync(user, "Admin"))
                throw new InvalidOperationException("Admins can view hubs without joining. Use the admin hub view feature instead.");

            // Check if user is the owner - they don't need to join
            if (hub.CreatedByUserId == request.UserId)
                throw new InvalidOperationException("You are the owner of this hub and already a participant");

            // Check if hub is open
            if (hub.Status != HubStatus.Open)
                throw new InvalidOperationException("Hub is not open for new participants");

            // Check if user has any existing participant record
            var allParticipants = await _participantRepository.GetAllAsync();
            var existingParticipant = allParticipants.FirstOrDefault(p => 
                p.HubId == hub.Id &&
                p.UserId == request.UserId);
            
            // If user is already active or pending, reject
            if (existingParticipant != null)
            {
                if (existingParticipant.Status == ParticipantStatus.Active)
                    throw new InvalidOperationException("You are already a participant in this hub");
                if (existingParticipant.Status == ParticipantStatus.Pending)
                    throw new InvalidOperationException("Your join request is already pending approval");
                
                // If user previously left, was rejected, or removed - allow rejoin by updating status
                // This reuses the existing participant record
            }

            // Check if hub is full (only for public hubs or when approving)
            if (!hub.IsPrivate && hub.CurrentParticipants >= hub.MaxParticipants)
                throw new InvalidOperationException("Hub is full");

            // Determine status based on hub privacy
            var status = hub.IsPrivate ? ParticipantStatus.Pending : ParticipantStatus.Active;

            HubParticipant participant;
            
            if (existingParticipant != null)
            {
                // Rejoin: Update existing participant record
                existingParticipant.Status = status;
                existingParticipant.JoinedAt = hub.IsPrivate ? null : DateTime.UtcNow;
                existingParticipant.LeftAt = null;
                _participantRepository.Update(existingParticipant);
                participant = existingParticipant;
            }
            else
            {
                // First time join: Create new participant
                participant = new HubParticipant
                {
                    HubId = hub.Id,
                    UserId = request.UserId,
                    IsOwner = false,
                    Status = status,
                    JoinedAt = hub.IsPrivate ? null : DateTime.UtcNow
                };
                await _participantRepository.AddAsync(participant);
            }

            // Only increment participant count for public hubs (immediate join)
            if (!hub.IsPrivate)
            {
                hub.CurrentParticipants++;
                _hubRepository.Update(hub);
            }

            // Save all changes to the database
            await _unitOfWork.SaveChangesAsync();

            // Send notifications after successful save
            if (!hub.IsPrivate)
            {
                // Get user info using UserManager (navigation property not loaded)
                var joiningUser = await _userManager.FindByIdAsync(request.UserId.ToString());
                var userName = joiningUser != null 
                    ? $"{joiningUser.FirstName} {joiningUser.LastName}" 
                    : $"User {request.UserId}";
                var profileImageUrl = joiningUser?.ProfileImageUrl;

                // Notify all participants that a new user joined (public hub)
                await _hubNotificationService.NotifyUserJoinedAsync(
                    request.HubCode, 
                    request.UserId, 
                    userName, 
                    profileImageUrl);
                
                // Notify admins about the join
                await NotifyAdminsAsync(userName, hub.Title, "joined");
            }
            else
            {
                // Notify hub owner of pending join request (private hub)
                var ownerParticipant = allParticipants.FirstOrDefault(p => p.HubId == hub.Id && p.IsOwner);
                if (ownerParticipant != null)
                {
                    // Get user info using UserManager (navigation property not loaded)
                    var joiningUser = await _userManager.FindByIdAsync(request.UserId.ToString());
                    var userName = joiningUser != null 
                        ? $"{joiningUser.FirstName} {joiningUser.LastName}" 
                        : $"User {request.UserId}";

                    // Create a persistent notification for the hub owner
                    var notification = new Notification
                    {
                        UserId = ownerParticipant.UserId,
                        Title = "New Join Request",
                        Message = $"{userName} wants to join your private hub '{hub.Title}'",
                        Type = NotificationType.HubJoinRequest,
                        RelatedEntityType = "Hub",
                        RelatedEntityId = hub.Id,
                        ActionUrl = $"/hubs/{hub.HubCode}/participants",
                        IsRead = false,
                        CreatedAt = DateTime.UtcNow
                    };
                    await _notificationRepository.AddAsync(notification);
                    await _unitOfWork.SaveChangesAsync();

                    // Send real-time SignalR notification
                    await _hubNotificationService.NotifyJoinRequestAsync(
                        request.HubCode,
                        ownerParticipant.UserId,
                        request.UserId,
                        userName);

                    // Also send the new notification via SignalR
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
                    
                    // Notify admins about the join request
                    await NotifyAdminsAsync(userName, hub.Title, "requested to join");
                }
            }

            return new HubJoinResultDto
            {
                HubCode = hub.HubCode,
                HubTitle = hub.Title,
                Status = status,
                IsPending = hub.IsPrivate,
                Message = hub.IsPrivate 
                    ? "Your join request has been submitted. Waiting for owner approval."
                    : "You have successfully joined the hub."
            };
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
                        RelatedEntityId = 0, // Not specific to entity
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
