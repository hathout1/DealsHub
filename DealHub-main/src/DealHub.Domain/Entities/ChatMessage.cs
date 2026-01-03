using DealHub.Domain.Common;

namespace DealHub.Domain.Entities;

public class ChatMessage : BaseEntity
{
    public int UserId { get; set; }
    public string SessionId { get; set; } = string.Empty; // Session grouping
    public string Message { get; set; } = string.Empty;
    public string Response { get; set; } = string.Empty;
    public string Language { get; set; } = "ar"; // "ar" or "en"
    
    // Navigation properties
    public virtual ApplicationUser User { get; set; } = null!;
}
