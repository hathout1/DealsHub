using DealHub.Application.Commands.Notifications;
using DealHub.Domain.Common;
using DealHub.Domain.Entities;
using MediatR;

namespace DealHub.Application.Features.Notifications.Handlers
{
    public class DeleteNotificationCommandHandler : IRequestHandler<DeleteNotificationCommand, bool>
    {
        private readonly IGenericRepository<Notification> _notificationRepository;
        private readonly IUnitOfWork _unitOfWork;

        public DeleteNotificationCommandHandler(
            IGenericRepository<Notification> notificationRepository,
            IUnitOfWork unitOfWork)
        {
            _notificationRepository = notificationRepository;
            _unitOfWork = unitOfWork;
        }

        public async Task<bool> Handle(DeleteNotificationCommand request, CancellationToken cancellationToken)
        {
            var notification = await _notificationRepository.SingleOrDefaultAsync(
                n => n.Id == request.NotificationId && n.UserId == request.UserId);

            if (notification == null)
            {
                return false;
            }

            _notificationRepository.Remove(notification);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }
    }
}
