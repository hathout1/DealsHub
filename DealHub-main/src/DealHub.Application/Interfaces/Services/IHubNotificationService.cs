using DealHub.Application.Dtos.Responses.Hubs;

namespace DealHub.Application.Interfaces.Services
{
    /// <summary>
    /// Service for real-time SignalR notifications in hubs.
    /// This is separate from INotificationService which handles persistent DB notifications.
    /// IHubNotificationService is purely for real-time broadcasting via SignalR.
    /// </summary>
    public interface IHubNotificationService
    {
        #region Message Broadcasting

        /// <summary>
        /// Broadcasts a new message to all participants in a hub
        /// </summary>
        Task BroadcastMessageAsync(string hubCode, HubMessageDto message);

        /// <summary>
        /// Broadcasts a message edit to all participants in a hub
        /// </summary>
        Task BroadcastMessageEditedAsync(string hubCode, int messageId, string newContent, DateTime editedAt);

        /// <summary>
        /// Broadcasts a message deletion to all participants in a hub
        /// </summary>
        Task BroadcastMessageDeletedAsync(string hubCode, int messageId);

        #endregion

        #region Participant Activity

        /// <summary>
        /// Notifies all participants that a user joined the hub (public hub - immediate join)
        /// </summary>
        Task NotifyUserJoinedAsync(string hubCode, int userId, string userName, string? profileImageUrl);

        /// <summary>
        /// Notifies all participants that a user left the hub
        /// </summary>
        Task NotifyUserLeftAsync(string hubCode, int userId, string userName);

        /// <summary>
        /// Notifies hub owner that a user requested to join (private hub)
        /// </summary>
        Task NotifyJoinRequestAsync(string hubCode, int ownerId, int requesterId, string requesterName);

        /// <summary>
        /// Notifies the user that their join request was approved
        /// </summary>
        Task NotifyApprovalAsync(string hubCode, int userId, string hubTitle);

        /// <summary>
        /// Notifies the user that their join request was rejected
        /// </summary>
        Task NotifyRejectionAsync(string hubCode, int userId, string hubTitle, string? reason);

        /// <summary>
        /// Notifies a user that they were removed from the hub
        /// </summary>
        Task NotifyRemovedAsync(string hubCode, int userId, string hubTitle, string? reason);

        #endregion

        #region Typing Indicators

        /// <summary>
        /// Broadcasts that a user started typing in the hub
        /// </summary>
        Task BroadcastTypingStartedAsync(string hubCode, int userId, string userName);

        /// <summary>
        /// Broadcasts that a user stopped typing in the hub
        /// </summary>
        Task BroadcastTypingStoppedAsync(string hubCode, int userId);

        #endregion

        #region Presence

        /// <summary>
        /// Gets the list of online user IDs in a hub
        /// </summary>
        Task<IEnumerable<int>> GetOnlineUsersAsync(string hubCode);

        /// <summary>
        /// Broadcasts the current online users list to all participants
        /// </summary>
        Task BroadcastOnlineUsersAsync(string hubCode);

        #endregion

        #region User Notifications

        /// <summary>
        /// Sends a new notification to a specific user via SignalR
        /// </summary>
        Task SendNewNotificationAsync(int userId, object notification);

        /// <summary>
        /// Updates the unread notification count badge for a user
        /// </summary>
        Task SendUnreadCountUpdateAsync(int userId, int count);

        #endregion

        #region Admin Reports

        /// <summary>
        /// Notifies all admins that a new report was submitted
        /// </summary>
        Task NotifyAdminNewReportAsync(int reportId);

        /// <summary>
        /// Notifies all admins that a report was resolved (suspend/dismiss)
        /// </summary>
        Task NotifyReportResolvedAsync(int reportId, bool suspended);

        #endregion
    }
}
