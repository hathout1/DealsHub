namespace DealHub.Application.DTOs.Responses.Chatbot;

public class ChatbotResponse
{
    public string Message { get; set; } = string.Empty;
    public string SessionId { get; set; } = string.Empty; // Session identifier for history tracking
    public List<OfferSummary> Offers { get; set; } = new();
    public ChatStatistics Statistics { get; set; } = new();
    public List<string> Suggestions { get; set; } = new();
}

public class OfferSummary
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public string City { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = string.Empty;
    public int ActiveHubsCount { get; set; }
    public int TotalParticipantsCount { get; set; }
    public bool IsTrending { get; set; }
}

public class ChatStatistics
{
    public int TotalCount { get; set; }
    public Dictionary<string, int>? ByCity { get; set; }
    public Dictionary<string, int>? ByGovernorate { get; set; }
}
