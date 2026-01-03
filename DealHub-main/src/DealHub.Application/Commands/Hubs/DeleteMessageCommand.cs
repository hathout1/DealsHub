using MediatR;

namespace DealHub.Application.Commands.Hubs
{
    /// <summary>
    /// Command to delete a message (own messages only, or hub owner can delete any)
    /// </summary>
    public class DeleteMessageCommand : IRequest<bool>
    {
        public string HubCode { get; set; } = string.Empty;
        public int MessageId { get; set; }
        public int UserId { get; set; }
    }
}
