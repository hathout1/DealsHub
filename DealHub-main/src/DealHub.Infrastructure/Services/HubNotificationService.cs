using Microsoft.AspNetCore.SignalR;
using DealHub.Application.Interfaces.Services;
using DealHub.Application.Dtos.Responses.Hubs;
using System.Collections.Concurrent;

namespace DealHub.Infrastructure.Services
{
    /// <summary>
    /// SignalR hub notification service for real-time broadcasting.
    /// Uses simple in-memory presence tracking (can be upgraded to Redis for distributed scenarios).
    /// </summary>
    public class HubNotificationService : IHubNotificationService
    {
        private readonly IHubContext<DealHubHubBase> _hubContext;
        
        // Simple in-memory presence tracking
        // Key: hubCode, Value: Dictionary<userId, connectionId>
        private static readonly ConcurrentDictionary<string, ConcurrentDictionary<int, string>> _hubPresence = new();
        
        // Track user's connection to userId mapping
        // Key: connectionId, Value: (userId, hubCode)
        private static readonly ConcurrentDictionary<string, (int UserId, string HubCode)> _connectionUsers = new();

        public HubNotificationService(IHubContext<DealHubHubBase> hubContext)
        {
            _hubContext = hubContext;
        }

        #region Message Broadcasting

        public async Task BroadcastMessageAsync(string hubCode, HubMessageDto message)
        {
            await _hubContext.Clients.Group(hubCode).SendAsync("ReceiveMessage", new
            {
                hubCode = hubCode,  // Include hubCode so frontend can match
                id = message.Id,
                userId = message.UserId,
                userName = message.UserName,
                profileImageUrl = message.ProfileImageUrl,
                content = message.Content,
                attachmentUrl = message.AttachmentUrl,
                sentAt = message.SentAt,
                type = message.Type.ToString().ToLower()
            });
        }

        public async Task BroadcastMessageEditedAsync(string hubCode, int messageId, string newContent, DateTime editedAt)
        {
            await _hubContext.Clients.Group(hubCode).SendAsync("MessageEdited", new
            {
                hubCode = hubCode,
                messageId,
                newContent,
                editedAt
            });
        }

        public async Task BroadcastMessageDeletedAsync(string hubCode, int messageId)
        {
            await _hubContext.Clients.Group(hubCode).SendAsync("MessageDeleted", new
            {
                hubCode = hubCode,
                messageId
            });
        }

        #endregion

        #region Participant Activity

        public async Task NotifyUserJoinedAsync(string hubCode, int userId, string userName, string? profileImageUrl)
        {
            await _hubContext.Clients.Group(hubCode).SendAsync("UserJoined", new
            {
                userId,
                userName,
                profileImageUrl,
                status = "Active",
                timestamp = DateTime.UtcNow
            });
        }

        public async Task NotifyUserLeftAsync(string hubCode, int userId, string userName)
        {
            await _hubContext.Clients.Group(hubCode).SendAsync("UserLeft", new
            {
                userId,
                userName,
                timestamp = DateTime.UtcNow
            });
        }

        public async Task NotifyJoinRequestAsync(string hubCode, int ownerId, int requesterId, string requesterName)
        {
            // Send notification to hub owner (via their user-specific group)
            await _hubContext.Clients.Group($"user_{ownerId}").SendAsync("JoinRequest", new
            {
                hubCode,
                requesterId,
                requesterName,
                timestamp = DateTime.UtcNow
            });
        }

        public async Task NotifyApprovalAsync(string hubCode, int userId, string hubTitle)
        {
            await _hubContext.Clients.Group($"user_{userId}").SendAsync("JoinApproved", new
            {
                hubCode,
                hubTitle,
                status = "Active",
                message = $"Your request to join '{hubTitle}' has been approved!",
                timestamp = DateTime.UtcNow
            });
        }

        public async Task NotifyRejectionAsync(string hubCode, int userId, string hubTitle, string? reason)
        {
            await _hubContext.Clients.Group($"user_{userId}").SendAsync("JoinRejected", new
            {
                hubCode,
                hubTitle,
                reason,
                message = $"Your request to join '{hubTitle}' has been rejected.",
                timestamp = DateTime.UtcNow
            });
        }

        public async Task NotifyRemovedAsync(string hubCode, int userId, string hubTitle, string? reason)
        {
            await _hubContext.Clients.Group($"user_{userId}").SendAsync("RemovedFromHub", new
            {
                hubCode,
                hubTitle,
                reason,
                message = $"You have been removed from '{hubTitle}'.",
                timestamp = DateTime.UtcNow
            });
        }

        #endregion

        #region Typing Indicators

        public async Task BroadcastTypingStartedAsync(string hubCode, int userId, string userName)
        {
            await _hubContext.Clients.GroupExcept(hubCode, GetUserConnectionId(hubCode, userId) ?? "").SendAsync("UserTyping", new
            {
                userId,
                userName,
                isTyping = true
            });
        }

        public async Task BroadcastTypingStoppedAsync(string hubCode, int userId)
        {
            await _hubContext.Clients.GroupExcept(hubCode, GetUserConnectionId(hubCode, userId) ?? "").SendAsync("UserTyping", new
            {
                userId,
                isTyping = false
            });
        }

        #endregion

        #region Presence Management

        public Task<IEnumerable<int>> GetOnlineUsersAsync(string hubCode)
        {
            if (_hubPresence.TryGetValue(hubCode, out var users))
            {
                return Task.FromResult(users.Keys.AsEnumerable());
            }
            return Task.FromResult(Enumerable.Empty<int>());
        }

        public async Task BroadcastOnlineUsersAsync(string hubCode)
        {
            var onlineUsers = await GetOnlineUsersAsync(hubCode);
            await _hubContext.Clients.Group(hubCode).SendAsync("OnlineUsers", new
            {
                hubCode,
                userIds = onlineUsers.ToList()
            });
        }

        #endregion

        #region User Notifications

        public async Task SendNewNotificationAsync(int userId, object notification)
        {
            await _hubContext.Clients.Group($"user_{userId}").SendAsync("NewNotification", notification);
        }

        public async Task SendUnreadCountUpdateAsync(int userId, int count)
        {
            await _hubContext.Clients.Group($"user_{userId}").SendAsync("UnreadCountUpdate", new
            {
                count
            });
        }

        #endregion

        #region Admin Reports

        public async Task NotifyAdminNewReportAsync(int reportId)
        {
            await _hubContext.Clients.Group("Admins").SendAsync("NewReportSubmitted", new
            {
                reportId,
                timestamp = DateTime.UtcNow
            });
        }

        public async Task NotifyReportResolvedAsync(int reportId, bool suspended)
        {
            await _hubContext.Clients.Group("Admins").SendAsync("ReportResolved", new
            {
                reportId,
                suspended,
                timestamp = DateTime.UtcNow
            });
        }

        #endregion

        #region Connection Tracking

        /// <summary>
        /// Called when a user connects to a hub (from DealHubHub.JoinHub)
        /// </summary>
        public static void TrackUserConnection(string hubCode, int userId, string connectionId)
        {
            var hubUsers = _hubPresence.GetOrAdd(hubCode, _ => new ConcurrentDictionary<int, string>());
            hubUsers[userId] = connectionId;
            _connectionUsers[connectionId] = (userId, hubCode);
        }

        /// <summary>
        /// Called when a user disconnects (from DealHubHub.OnDisconnectedAsync)
        /// </summary>
        public static (int UserId, string HubCode)? RemoveUserConnection(string connectionId)
        {
            if (_connectionUsers.TryRemove(connectionId, out var userInfo))
            {
                if (_hubPresence.TryGetValue(userInfo.HubCode, out var hubUsers))
                {
                    hubUsers.TryRemove(userInfo.UserId, out _);
                }
                return userInfo;
            }
            return null;
        }

        /// <summary>
        /// Get connection ID for a user in a specific hub
        /// </summary>
        private static string? GetUserConnectionId(string hubCode, int userId)
        {
            if (_hubPresence.TryGetValue(hubCode, out var users) && users.TryGetValue(userId, out var connectionId))
            {
                return connectionId;
            }
            return null;
        }

        #endregion
    }

    /// <summary>
    /// Abstract base class for the SignalR hub. 
    /// Allows Infrastructure to use IHubContext without referencing the API project.
    /// The actual DealHubHub in API will inherit from this.
    /// </summary>
    public abstract class DealHubHubBase : Hub
    {
    }
}
