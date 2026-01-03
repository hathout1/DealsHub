using DealHub.Domain.Enums;

namespace DealHub.Application.Dtos.Responses.Subscriptions
{
    public class SubscriptionResultDto
    {
        public bool Success { get; set; }
        public string Message { get; set; }
        public SubscriptionTier Tier { get; set; }
        public DateTime? ExpiresAt { get; set; }
    }
}
