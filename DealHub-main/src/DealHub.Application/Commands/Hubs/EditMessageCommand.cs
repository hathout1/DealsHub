using MediatR;
using DealHub.Application.Dtos.Responses.Hubs;

namespace DealHub.Application.Commands.Hubs
{
    /// <summary>
    /// Command to edit a message (own messages only)
    /// </summary>
    public class EditMessageCommand : IRequest<HubMessageDto>
    {
        public string HubCode { get; set; } = string.Empty;
        public int MessageId { get; set; }
        public int UserId { get; set; }
        public string NewMessageText { get; set; } = string.Empty;
    }
}
