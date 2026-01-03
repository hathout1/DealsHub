using DealHub.Application.Dtos.Responses.Notifications;
using MediatR;

namespace DealHub.Application.Queries.Notifications
{
    public class GetNotificationsQuery : IRequest<List<UserNotificationDto>>
    {
        public int UserId { get; set; }
        public bool? UnreadOnly { get; set; }
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 20;
    }
}
