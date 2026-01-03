namespace DealHub.Application.Dtos.Requests.Payments
{
    public class PaymentInfoDto
    {
        public string CardNumber { get; set; }
        public string ExpiryMonth { get; set; }
        public string ExpiryYear { get; set; }
        public string CVV { get; set; }
        public string CardholderName { get; set; }
        public decimal Amount { get; set; }
        public string Currency { get; set; } = "EGP";
        public string PaymentMethod { get; set; } = "CreditCard"; // CreditCard, BankTransfer, Wallet
    }
}
