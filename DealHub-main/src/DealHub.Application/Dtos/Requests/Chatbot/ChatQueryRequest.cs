namespace DealHub.Application.DTOs.Requests.Chatbot;

public class ChatQueryRequest
{
    public string Message { get; set; } = string.Empty;
    public string Language { get; set; } = "ar"; // "ar" or "en"
    public string? SessionId { get; set; } // Optional session identifier
}
