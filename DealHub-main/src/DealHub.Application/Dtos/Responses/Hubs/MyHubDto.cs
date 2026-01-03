namespace DealHub.Application.Dtos.Responses.Hubs
{
    public class MyHubDto
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string Description { get; set; }
        public int OfferId { get; set; }
        public string OfferTitle { get; set; }
        public string OfferImageUrl { get; set; }
        public string LastMessage { get; set; }
        public string LastMessageSender { get; set; }
        public DateTime LastActivityTime { get; set; }
        public int UnreadCount { get; set; }
        public int Members { get; set; }
        public int MaxMembers { get; set; }
        public string Status { get; set; }
        public bool IsOwner { get; set; }
    }
}
