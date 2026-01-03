using DealHub.Application.Dtos.Responses.Notifications;
using DealHub.Application.Queries.Notifications;
using DealHub.Domain.Common;
using DealHub.Domain.Entities;
using MediatR;

namespace DealHub.Application.Features.Notifications.Handlers
{
    public class GetNotificationsQueryHandler : IRequestHandler<GetNotificationsQuery, List<UserNotificationDto>>
    {
        private readonly IGenericRepository<Notification> _notificationRepository;

        public GetNotificationsQueryHandler(IGenericRepository<Notification> notificationRepository)
        {
            _notificationRepository = notificationRepository;
        }

        public async Task<List<UserNotificationDto>> Handle(GetNotificationsQuery request, CancellationToken cancellationToken)
        {
            var allNotifications = await _notificationRepository.FindAsync(n => n.UserId == request.UserId);
            
            var query = allNotifications.AsQueryable();

            if (request.UnreadOnly == true)
            {
                query = query.Where(n => !n.IsRead);
            }

            var notifications = query
                .OrderByDescending(n => n.CreatedAt)
                .Skip((request.Page - 1) * request.PageSize)
                .Take(request.PageSize)
                .Select(n => new UserNotificationDto
                {
                    Id = n.Id,
                    Type = n.Type,
                    Title = n.Title,
                    Message = n.Message,
                    IsRead = n.IsRead,
                    CreatedAt = n.CreatedAt,
                    ActionUrl = n.ActionUrl
                })
                .ToList();

            return notifications;
        }
    }
}
