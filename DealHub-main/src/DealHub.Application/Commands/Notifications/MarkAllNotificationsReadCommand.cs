using MediatR;

namespace DealHub.Application.Commands.Notifications
{
    public class MarkAllNotificationsReadCommand : IRequest<int>
    {
        public int UserId { get; set; }
    }
}
