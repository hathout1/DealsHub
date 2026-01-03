using System.Threading.Tasks;
using DealHub.Domain.Enums;

namespace DealHub.Application.Interfaces.Services
{
    public interface IEmailService
    {
        /// <summary>
        /// Sends a welcome email to new users
        /// </summary>
        Task SendWelcomeEmailAsync(string email, string firstName);

        /// <summary>
        /// Sends email verification email
        /// </summary>
        Task SendEmailVerificationAsync(string email, string firstName, string verificationLink);

        /// <summary>
        /// Sends password reset email
        /// </summary>
        Task SendPasswordResetEmailAsync(string email, string firstName, string resetLink);

        /// <summary>
        /// Sends password changed confirmation email
        /// </summary>
        Task SendPasswordChangedEmailAsync(string email, string firstName);

        /// <summary>
        /// Sends hub invitation email
        /// </summary>
        Task SendHubInvitationEmailAsync(string email, string inviteeName, string inviterName, string hubName, string invitationLink);

        /// <summary>
        /// Sends hub joined confirmation email
        /// </summary>
        Task SendHubJoinedEmailAsync(string email, string userName, string hubName);

        /// <summary>
        /// Sends hub completed email to participants
        /// </summary>
        Task SendHubCompletedEmailAsync(string email, string userName, string hubName);

        /// <summary>
        /// Sends subscription purchased email
        /// </summary>
        Task SendSubscriptionPurchasedEmailAsync(string email, string userName, SubscriptionTier tier, DateTime expiryDate);

        /// <summary>
        /// Sends subscription expiring soon email
        /// </summary>
        Task SendSubscriptionExpiringSoonEmailAsync(string email, string userName, int daysRemaining);

        /// <summary>
        /// Sends account suspended email
        /// </summary>
        Task SendAccountSuspendedEmailAsync(string email, string userName, string reason);

        /// <summary>
        /// Sends account activated email
        /// </summary>
        Task SendAccountActivatedEmailAsync(string email, string userName);

        /// <summary>
        /// Sends generic notification email
        /// </summary>
        Task SendNotificationEmailAsync(string email, string subject, string message);
    }
}
