using DealHub.Application.Commands.Notifications;
using DealHub.Application.Queries.Notifications;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace DealHub.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class NotificationsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public NotificationsController(IMediator mediator)
        {
            _mediator = mediator;
        }

        private int GetUserId()
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            return int.TryParse(userIdClaim, out var userId) ? userId : 0;
        }

        /// <summary>
        /// Get user notifications with optional filtering
        /// </summary>
        [HttpGet]
        public async Task<IActionResult> GetNotifications(
            [FromQuery] bool? unreadOnly,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 20)
        {
            var userId = GetUserId();
            if (userId == 0) return Unauthorized();

            var query = new GetNotificationsQuery
            {
                UserId = userId,
                UnreadOnly = unreadOnly,
                Page = page,
                PageSize = Math.Min(pageSize, 50) // Max 50 per page
            };

            var notifications = await _mediator.Send(query);
            return Ok(notifications);
        }

        /// <summary>
        /// Get count of unread notifications
        /// </summary>
        [HttpGet("unread-count")]
        public async Task<IActionResult> GetUnreadCount()
        {
            var userId = GetUserId();
            if (userId == 0) return Unauthorized();

            var count = await _mediator.Send(new GetUnreadCountQuery { UserId = userId });
            return Ok(new { count });
        }

        /// <summary>
        /// Get pending hub join requests for all hubs owned by the current user
        /// </summary>
        [HttpGet("pending-requests")]
        public async Task<IActionResult> GetPendingRequests(
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 20)
        {
            var userId = GetUserId();
            if (userId == 0) return Unauthorized();

            var query = new GetPendingRequestsQuery
            {
                UserId = userId,
                Page = page,
                PageSize = Math.Min(pageSize, 50)
            };

            var result = await _mediator.Send(query);
            return Ok(result);
        }

        /// <summary>
        /// Mark a specific notification as read
        /// </summary>
        [HttpPost("{id}/read")]
        public async Task<IActionResult> MarkAsRead(int id)
        {
            var userId = GetUserId();
            if (userId == 0) return Unauthorized();

            var result = await _mediator.Send(new MarkNotificationReadCommand
            {
                NotificationId = id,
                UserId = userId
            });

            if (!result)
            {
                return NotFound(new { message = "Notification not found" });
            }

            return Ok(new { message = "Notification marked as read" });
        }

        /// <summary>
        /// Mark all notifications as read
        /// </summary>
        [HttpPost("read-all")]
        public async Task<IActionResult> MarkAllAsRead()
        {
            var userId = GetUserId();
            if (userId == 0) return Unauthorized();

            var count = await _mediator.Send(new MarkAllNotificationsReadCommand { UserId = userId });
            return Ok(new { message = $"{count} notifications marked as read", count });
        }

        /// <summary>
        /// Delete a notification
        /// </summary>
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteNotification(int id)
        {
            var userId = GetUserId();
            if (userId == 0) return Unauthorized();

            var result = await _mediator.Send(new DeleteNotificationCommand
            {
                NotificationId = id,
                UserId = userId
            });

            if (!result)
            {
                return NotFound(new { message = "Notification not found" });
            }

            return Ok(new { message = "Notification deleted" });
        }
    }
}
