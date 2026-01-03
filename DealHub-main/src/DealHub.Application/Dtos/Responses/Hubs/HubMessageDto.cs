using DealHub.Domain.Enums;

namespace DealHub.Application.Dtos.Responses.Hubs
{
    public class HubMessageDto
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public string? ProfileImageUrl { get; set; }
        public string Content { get; set; } = string.Empty;
        public string? AttachmentUrl { get; set; }
        public DateTime SentAt { get; set; }
        public DateTime? EditedAt { get; set; }
        public bool IsEdited => EditedAt.HasValue;
        public MessageType Type { get; set; }
        public bool IsOwnMessage { get; set; }  // Set by the API based on requesting user
    }
}
