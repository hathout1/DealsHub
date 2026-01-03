using DealHub.Application.Commands.Notifications;
using DealHub.Domain.Common;
using DealHub.Domain.Entities;
using MediatR;

namespace DealHub.Application.Features.Notifications.Handlers
{
    public class MarkNotificationReadCommandHandler : IRequestHandler<MarkNotificationReadCommand, bool>
    {
        private readonly IGenericRepository<Notification> _notificationRepository;
        private readonly IUnitOfWork _unitOfWork;

        public MarkNotificationReadCommandHandler(
            IGenericRepository<Notification> notificationRepository,
            IUnitOfWork unitOfWork)
        {
            _notificationRepository = notificationRepository;
            _unitOfWork = unitOfWork;
        }

        public async Task<bool> Handle(MarkNotificationReadCommand request, CancellationToken cancellationToken)
        {
            var notification = await _notificationRepository.SingleOrDefaultAsync(
                n => n.Id == request.NotificationId && n.UserId == request.UserId);

            if (notification == null)
            {
                return false;
            }

            if (!notification.IsRead)
            {
                notification.IsRead = true;
                notification.ReadAt = DateTime.UtcNow;
                _notificationRepository.Update(notification);
                await _unitOfWork.SaveChangesAsync();
            }

            return true;
        }
    }
}
