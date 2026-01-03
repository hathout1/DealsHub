using MediatR;
using DealHub.Application.Dtos.Responses.Hubs;
using DealHub.Domain.Enums;

namespace DealHub.Application.Commands.Hubs
{
    /// <summary>
    /// Command to send a message in a hub (active participants only)
    /// </summary>
    public class SendMessageCommand : IRequest<HubMessageDto>
    {
        public string HubCode { get; set; } = string.Empty;
        public int UserId { get; set; }
        public string MessageText { get; set; } = string.Empty;
        public MessageType MessageType { get; set; } = MessageType.Text;
        public string? AttachmentUrl { get; set; }
    }
}
