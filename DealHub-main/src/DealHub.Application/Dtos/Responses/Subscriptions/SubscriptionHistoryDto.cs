using DealHub.Domain.Enums;

namespace DealHub.Application.Dtos.Responses.Subscriptions
{
    public class SubscriptionHistoryDto
    {
        public SubscriptionTier Tier { get; set; }
        public DateTime StartedAt { get; set; }
        public DateTime? EndedAt { get; set; }
        public string Status { get; set; }
    }
}
