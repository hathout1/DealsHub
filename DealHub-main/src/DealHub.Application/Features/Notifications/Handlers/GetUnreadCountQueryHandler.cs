using DealHub.Application.Queries.Notifications;
using DealHub.Domain.Common;
using DealHub.Domain.Entities;
using MediatR;

namespace DealHub.Application.Features.Notifications.Handlers
{
    public class GetUnreadCountQueryHandler : IRequestHandler<GetUnreadCountQuery, int>
    {
        private readonly IGenericRepository<Notification> _notificationRepository;

        public GetUnreadCountQueryHandler(IGenericRepository<Notification> notificationRepository)
        {
            _notificationRepository = notificationRepository;
        }

        public async Task<int> Handle(GetUnreadCountQuery request, CancellationToken cancellationToken)
        {
            return await _notificationRepository.CountAsync(n => n.UserId == request.UserId && !n.IsRead);
        }
    }
}
