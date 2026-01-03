using DealHub.Application.DTOs.Responses.Chatbot;
using DealHub.Domain.Entities;

namespace DealHub.Application.Services.Chatbot;

public interface IChatbotService
{
    Task<ChatbotResponse> ProcessQueryAsync(int userId, string query, string language, string? sessionId = null);
    Task<List<ChatMessage>> GetConversationHistoryAsync(int userId, string? sessionId = null, int page = 1, int pageSize = 20);
    Task<string> GetWelcomeMessageAsync(string language = "ar");
}
