using DealHub.Application.Dtos.Responses.Notifications;
using System.Threading.Tasks;
using DealHub.Domain.Enums;

namespace DealHub.Application.Interfaces.Services
{
    public interface INotificationService
    {
        /// <summary>
        /// Sends notification to a user
        /// </summary>
        Task CreateNotificationAsync(int userId, NotificationType type, string title, string message, string? actionUrl = null, string? relatedEntityType = null, int? relatedEntityId = null);

        /// <summary>
        /// Gets notifications for a user
        /// </summary>
        Task<ICollection<UserNotificationDto>> GetUserNotificationsAsync(int userId);

        /// <summary>
        /// Marks a notification as read
        /// </summary>
        Task<bool> MarkNotificationAsReadAsync(int userId, int notificationId);

        /// <summary>
        /// Marks all notifications as read for a user
        /// </summary>
        Task<bool> MarkAllNotificationsAsReadAsync(int userId);

        /// <summary>
        /// Gets unread notification count for a user
        /// </summary>
        Task<int> GetUnreadNotificationCountAsync(int userId);

        /// <summary>
        /// Sends hub invitation notification
        /// </summary>
        Task SendHubInvitationNotificationAsync(int recipientId, int hubId, string hubCode);

        /// <summary>
        /// Sends hub joined notification
        /// </summary>
        Task SendHubJoinedNotificationAsync(int hubId, int newParticipantId);

        /// <summary>
        /// Sends hub completed notification to all participants
        /// </summary>
        Task SendHubCompletedNotificationAsync(int hubId);

        /// <summary>
        /// Sends hub cancelled notification to all participants
        /// </summary>
        Task SendHubCancelledNotificationAsync(int hubId);

        /// <summary>
        /// Sends system notification to all users (admin only)
        /// </summary>
        Task SendSystemNotificationAsync(string title, string message);

        /// <summary>
        /// Sends subscription expiring notification
        /// </summary>
        Task SendSubscriptionExpiringNotificationAsync(int userId, int daysUntilExpiry);
    }
}
