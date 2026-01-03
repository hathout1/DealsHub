using MediatR;

namespace DealHub.Application.Commands.Notifications
{
    public class MarkNotificationReadCommand : IRequest<bool>
    {
        public int NotificationId { get; set; }
        public int UserId { get; set; }
    }
}
