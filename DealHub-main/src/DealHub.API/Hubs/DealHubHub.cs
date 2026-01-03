using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using System.Security.Claims;
using DealHub.Infrastructure.Services;
using DealHub.Application.Interfaces.Services;

namespace DealHub.API.Hubs
{
    /// <summary>
    /// SignalR hub for real-time communication in DealHub.
    /// Handles:
    /// - Hub group management (join/leave)
    /// - Typing indicators
    /// - Presence tracking (online users)
    /// - User-specific notifications
    /// Note: Admins can view hub chat invisibly - they are not tracked in presence
    /// </summary>
    [Authorize]
    public class DealHubHub : DealHubHubBase
    {
        private readonly ILogger<DealHubHub> _logger;
        private readonly IHubNotificationService _hubNotificationService;

        public DealHubHub(ILogger<DealHubHub> logger, IHubNotificationService hubNotificationService)
        {
            _logger = logger;
            _hubNotificationService = hubNotificationService;
        }

        /// <summary>
        /// Check if the current user is an admin
        /// </summary>
        private bool IsAdmin()
        {
            return Context.User?.IsInRole("Admin") ?? false;
        }

        /// <summary>
        /// Called when a client connects to the hub
        /// </summary>
        public override async Task OnConnectedAsync()
        {
            var userId = GetUserId();
            if (userId.HasValue)
            {
                // Add user to their personal notification group
                await Groups.AddToGroupAsync(Context.ConnectionId, $"user_{userId}");
                // Admins also join the global Admins group for system-wide signals
                if (IsAdmin())
                {
                    await Groups.AddToGroupAsync(Context.ConnectionId, "Admins");
                }
                _logger.LogInformation("User {UserId} connected with connection {ConnectionId}", userId, Context.ConnectionId);
            }
            await base.OnConnectedAsync();
        }

        /// <summary>
        /// Called when a client disconnects from the hub
        /// </summary>
        public override async Task OnDisconnectedAsync(Exception? exception)
        {
            var userId = GetUserId();
            
            // Admins are invisible - don't notify others on disconnect
            if (IsAdmin())
            {
                if (userId.HasValue)
                {
                    await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"user_{userId}");
                    await Groups.RemoveFromGroupAsync(Context.ConnectionId, "Admins");
                }
                _logger.LogInformation("Admin {UserId} disconnected invisibly", userId);
                await base.OnDisconnectedAsync(exception);
                return;
            }
            
            // Remove from presence tracking and notify others (non-admins only)
            var userInfo = HubNotificationService.RemoveUserConnection(Context.ConnectionId);
            if (userInfo.HasValue)
            {
                var userName = Context.User?.Identity?.Name ?? "Unknown";
                await Clients.Group(userInfo.Value.HubCode).SendAsync("UserOffline", new
                {
                    userId = userInfo.Value.UserId,
                    userName,
                    timestamp = DateTime.UtcNow
                });
                _logger.LogInformation("User {UserId} disconnected from hub {HubCode}", userInfo.Value.UserId, userInfo.Value.HubCode);
            }

            if (userId.HasValue)
            {
                await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"user_{userId}");
            }

            await base.OnDisconnectedAsync(exception);
        }

        /// <summary>
        /// Join a hub's SignalR group for real-time updates
        /// </summary>
        public async Task JoinHub(string hubCode)
        {
            var userId = GetUserId();
            var userName = Context.User?.Identity?.Name ?? "Unknown";

            if (!userId.HasValue)
            {
                _logger.LogWarning("Unauthorized attempt to join hub {HubCode}", hubCode);
                throw new HubException("Unauthorized");
            }

            await Groups.AddToGroupAsync(Context.ConnectionId, hubCode);
            
            // Admins view hubs invisibly - don't track presence or notify others
            if (IsAdmin())
            {
                _logger.LogInformation("Admin {UserId} ({UserName}) joined hub {HubCode} invisibly", userId, userName, hubCode);
                return;
            }
            
            // Track presence (non-admins only)
            HubNotificationService.TrackUserConnection(hubCode, userId.Value, Context.ConnectionId);

            // Notify others in the hub (non-admins only)
            await Clients.GroupExcept(hubCode, Context.ConnectionId).SendAsync("UserOnline", new
            {
                userId = userId.Value,
                userName,
                timestamp = DateTime.UtcNow
            });

            _logger.LogInformation("User {UserId} ({UserName}) joined hub {HubCode}", userId, userName, hubCode);
        }

        /// <summary>
        /// Leave a hub's SignalR group
        /// </summary>
        public async Task LeaveHub(string hubCode)
        {
            var userId = GetUserId();
            var userName = Context.User?.Identity?.Name ?? "Unknown";

            await Groups.RemoveFromGroupAsync(Context.ConnectionId, hubCode);
            
            // Admins are invisible - don't remove from presence or notify
            if (IsAdmin())
            {
                _logger.LogInformation("Admin {UserId} left hub {HubCode} invisibly", userId, hubCode);
                return;
            }
            
            // Remove from presence tracking (non-admins only)
            HubNotificationService.RemoveUserConnection(Context.ConnectionId);

            // Notify others (non-admins only)
            await Clients.Group(hubCode).SendAsync("UserOffline", new
            {
                userId = userId ?? 0,
                userName,
                timestamp = DateTime.UtcNow
            });

            _logger.LogInformation("User {UserId} left hub {HubCode}", userId, hubCode);
        }

        /// <summary>
        /// Notify others that user is typing
        /// </summary>
        public async Task StartTyping(string hubCode)
        {
            var userId = GetUserId();
            var userName = Context.User?.Identity?.Name ?? "Unknown";

            // Admins are invisible - don't broadcast typing
            if (!userId.HasValue || IsAdmin()) return;

            await Clients.GroupExcept(hubCode, Context.ConnectionId).SendAsync("UserTyping", new
            {
                userId = userId.Value,
                userName,
                isTyping = true
            });
        }

        /// <summary>
        /// Notify others that user stopped typing
        /// </summary>
        public async Task StopTyping(string hubCode)
        {
            var userId = GetUserId();

            // Admins are invisible - don't broadcast typing
            if (!userId.HasValue || IsAdmin()) return;

            await Clients.GroupExcept(hubCode, Context.ConnectionId).SendAsync("UserTyping", new
            {
                userId = userId.Value,
                isTyping = false
            });
        }

        /// <summary>
        /// Send typing indicator (alias for StartTyping/StopTyping for frontend compatibility)
        /// </summary>
        public async Task SendTypingIndicator(string hubCode, bool isTyping)
        {
            var userId = GetUserId();
            var userName = Context.User?.Identity?.Name ?? "Unknown";

            // Admins are invisible - don't broadcast typing
            if (!userId.HasValue || IsAdmin()) return;

            await Clients.GroupExcept(hubCode, Context.ConnectionId).SendAsync("UserTyping", new
            {
                userId = userId.Value,
                userName,
                isTyping
            });
        }

        /// <summary>
        /// Send a message (primarily for direct SignalR messaging without REST API)
        /// Note: Most messages should go through POST /api/hubs/{hubCode}/messages for persistence
        /// </summary>
        public async Task SendMessage(string hubCode, string message)
        {
            var userId = GetUserId();
            var userName = Context.User?.Identity?.Name ?? "Unknown";

            if (!userId.HasValue)
            {
                throw new HubException("Unauthorized");
            }

            // This is a simple broadcast - messages sent via REST API use HubNotificationService
            await Clients.Group(hubCode).SendAsync("ReceiveMessage", new
            {
                userId = userId.Value,
                userName,
                content = message,
                sentAt = DateTime.UtcNow,
                type = "text"
            });
        }

        /// <summary>
        /// Get list of online users in a hub
        /// </summary>
        public async Task GetOnlineUsers(string hubCode)
        {
            var userId = GetUserId();

            if (!userId.HasValue)
            {
                _logger.LogWarning("Unauthorized attempt to get online users for hub {HubCode}", hubCode);
                throw new HubException("Unauthorized");
            }

            // Get online users and send back to caller
            var onlineUsers = await _hubNotificationService.GetOnlineUsersAsync(hubCode);
            
            await Clients.Caller.SendAsync("OnlineUsers", new
            {
                hubCode,
                userIds = onlineUsers.ToList(),
                timestamp = DateTime.UtcNow
            });

            _logger.LogInformation("User {UserId} requested online users for hub {HubCode}, found {Count} users", 
                userId, hubCode, onlineUsers.Count());
        }

        private int? GetUserId()
        {
            var userIdClaim = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (int.TryParse(userIdClaim, out var userId))
            {
                return userId;
            }
            return null;
        }
    }
}

