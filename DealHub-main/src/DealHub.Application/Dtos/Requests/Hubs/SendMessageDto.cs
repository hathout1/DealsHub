using DealHub.Domain.Enums;

namespace DealHub.Application.Dtos.Requests.Hubs
{
    /// <summary>
    /// DTO for sending a message in a hub
    /// </summary>
    public class SendMessageDto
    {
        public string MessageText { get; set; } = string.Empty;
        public MessageType MessageType { get; set; } = MessageType.Text;
        public string? AttachmentUrl { get; set; }
    }
}
