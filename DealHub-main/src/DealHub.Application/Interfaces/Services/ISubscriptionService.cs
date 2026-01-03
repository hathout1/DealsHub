using System.Threading.Tasks;
using System.Collections.Generic;
using DealHub.Application.Dtos.Requests.Payments;
using DealHub.Application.Dtos.Responses.Subscriptions;
using DealHub.Domain.Enums;

namespace DealHub.Application.Interfaces.Services
{
    public interface ISubscriptionService
    {
        /// <summary>
        /// Purchases a subscription for a user
        /// </summary>
        Task<SubscriptionResultDto> PurchaseSubscriptionAsync(int userId, SubscriptionTier tier, PaymentInfoDto paymentInfo);

        /// <summary>
        /// Cancels a user's subscription
        /// </summary>
        Task<bool> CancelSubscriptionAsync(int userId);

        /// <summary>
        /// Renews a user's subscription
        /// </summary>
        Task<SubscriptionResultDto> RenewSubscriptionAsync(int userId, PaymentInfoDto paymentInfo);

        /// <summary>
        /// Upgrades a user's subscription to higher tier
        /// </summary>
        Task<SubscriptionResultDto> UpgradeSubscriptionAsync(int userId, SubscriptionTier newTier, PaymentInfoDto paymentInfo);

        /// <summary>
        /// Downgrades a user's subscription (effective at next billing cycle)
        /// </summary>
        Task<bool> DowngradeSubscriptionAsync(int userId, SubscriptionTier newTier);

        /// <summary>
        /// Gets current user's subscription details
        /// </summary>
        Task<UserSubscriptionDto> GetUserSubscriptionAsync(int userId);

        /// <summary>
        /// Gets subscription history for a user
        /// </summary>
        Task<ICollection<SubscriptionHistoryDto>> GetSubscriptionHistoryAsync(int userId);

        /// <summary>
        /// Checks if a user has active premium subscription
        /// </summary>
        Task<bool> IsPremiumUserAsync(int userId);

        /// <summary>
        /// Gets premium user count (for analytics)
        /// </summary>
        Task<int> GetPremiumUserCountAsync();

        /// <summary>
        /// Processes expired subscriptions (should be called by background job)
        /// </summary>
        Task<int> ProcessExpiredSubscriptionsAsync();

        /// <summary>
        /// Gets users whose subscription expires soon (for notifications)
        /// </summary>
        Task<ICollection<int>> GetUsersWithExpiringSubscriptionsAsync(int daysUntilExpiry = 7);

        /// <summary>
        /// Gets available subscription plans
        /// </summary>
        Task<ICollection<SubscriptionPlanDto>> GetAvailablePlansAsync();

        /// <summary>
        /// Validates payment information
        /// </summary>
        Task<(bool IsValid, string ErrorMessage)> ValidatePaymentAsync(PaymentInfoDto paymentInfo);

        /// <summary>
        /// Processes refund for cancelled subscription
        /// </summary>
        Task<bool> ProcessRefundAsync(int userId, decimal refundAmount);
    }
}
