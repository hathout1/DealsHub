using DealHub.Domain.Enums;

namespace DealHub.Application.Dtos.Responses.Subscriptions
{
    public class SubscriptionPlanDto
    {
        public SubscriptionTier Tier { get; set; }
        public decimal Price { get; set; }
        public int DurationDays { get; set; }
        public IList<string> Benefits { get; set; } = new List<string>();
    }
}
