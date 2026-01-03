using DealHub.Application.Commands.Notifications;
using DealHub.Domain.Common;
using DealHub.Domain.Entities;
using MediatR;

namespace DealHub.Application.Features.Notifications.Handlers
{
    public class MarkAllNotificationsReadCommandHandler : IRequestHandler<MarkAllNotificationsReadCommand, int>
    {
        private readonly IGenericRepository<Notification> _notificationRepository;
        private readonly IUnitOfWork _unitOfWork;

        public MarkAllNotificationsReadCommandHandler(
            IGenericRepository<Notification> notificationRepository,
            IUnitOfWork unitOfWork)
        {
            _notificationRepository = notificationRepository;
            _unitOfWork = unitOfWork;
        }

        public async Task<int> Handle(MarkAllNotificationsReadCommand request, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;
            
            var unreadNotifications = await _notificationRepository.FindAsync(
                n => n.UserId == request.UserId && !n.IsRead);

            var count = 0;
            foreach (var notification in unreadNotifications)
            {
                notification.IsRead = true;
                notification.ReadAt = now;
                _notificationRepository.Update(notification);
                count++;
            }

            if (count > 0)
            {
                await _unitOfWork.SaveChangesAsync();
            }

            return count;
        }
    }
}
