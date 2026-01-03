using DealHub.Domain.Common;
using DealHub.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DealHub.Domain.Entities
{
    public class Subscription : BaseEntity
    {
        public int UserId { get; set; }
        public SubscriptionTier Tier { get; set; }

        // Payment
        public decimal Amount { get; set; }
        public string Currency { get; set; } = "EGP";
        public PaymentStatus PaymentStatus { get; set; }
        public string PaymentTransactionId { get; set; }
        public string PaymentMethod { get; set; }  // "CreditCard", "Wallet", etc.

        // Duration
        public DateTime StartDate { get; set; }
        public DateTime ExpiryDate { get; set; }
        public bool IsActive { get; set; } = true;
        public bool AutoRenew { get; set; } = false;

        // Timestamps
        public new DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? CancelledAt { get; set; }

        // Navigation Properties
        public virtual ApplicationUser User { get; set; }
    }
}
