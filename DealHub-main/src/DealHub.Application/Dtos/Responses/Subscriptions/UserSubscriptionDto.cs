using DealHub.Domain.Enums;

namespace DealHub.Application.Dtos.Responses.Subscriptions
{
    public class UserSubscriptionDto
    {
        public int UserId { get; set; }
        public SubscriptionTier Tier { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime ExpiryDate { get; set; }
        public bool IsActive { get; set; }
        public bool AutoRenew { get; set; }
        public decimal Amount { get; set; }
        public string Currency { get; set; }
        public string PaymentMethod { get; set; }
        public int DaysRemaining { get; set; }
    }
}
