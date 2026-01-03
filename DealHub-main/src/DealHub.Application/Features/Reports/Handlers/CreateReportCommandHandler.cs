using DealHub.Application.Commands.Reports;
using DealHub.Application.Dtos.Responses.Reports;
using DealHub.Application.Interfaces.Services;
using DealHub.Domain.Common;
using DealHub.Domain.Entities;
using DealHub.Domain.Enums;
using MediatR;
using Microsoft.AspNetCore.Identity;

namespace DealHub.Application.Features.Reports.Handlers
{
    public class CreateReportCommandHandler : IRequestHandler<CreateReportCommand, ReportDto>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IUserStatusGuard _userStatusGuard;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IHubNotificationService _hubNotificationService;

        public CreateReportCommandHandler(
            IUnitOfWork unitOfWork,
            IUserStatusGuard userStatusGuard,
            UserManager<ApplicationUser> userManager,
            IHubNotificationService hubNotificationService)
        {
            _unitOfWork = unitOfWork;
            _userStatusGuard = userStatusGuard;
            _userManager = userManager;
            _hubNotificationService = hubNotificationService;
        }

        public async Task<ReportDto> Handle(CreateReportCommand request, CancellationToken cancellationToken)
        {
            // Ensure reporter is active
            await _userStatusGuard.EnsureActiveUser(request.ReporterUserId);

            // Basic validations
            if (request.ReporterUserId == request.ReportedUserId)
                throw new InvalidOperationException("You cannot report yourself");

            var reportedUser = await _userManager.FindByIdAsync(request.ReportedUserId.ToString());
            if (reportedUser == null)
                throw new KeyNotFoundException("Reported user not found");

            var report = new UserReport
            {
                ReporterUserId = request.ReporterUserId,
                ReportedUserId = request.ReportedUserId,
                Reason = request.Reason?.Trim() ?? string.Empty,
                ScreenshotUrl = request.ScreenshotUrl ?? string.Empty,
                HubCode = request.HubCode ?? string.Empty,
                MessageId = request.MessageId,
                Status = ReportStatus.Open
            };

            await _unitOfWork.UserReports.AddAsync(report);
            await _unitOfWork.SaveChangesAsync();

            // Notify all admins in real-time (SignalR) about the new report
            await _hubNotificationService.NotifyAdminNewReportAsync(report.Id);

            var reporter = await _userManager.FindByIdAsync(request.ReporterUserId.ToString());

            return new ReportDto
            {
                Id = report.Id,
                ReporterUserId = report.ReporterUserId,
                ReporterName = BuildFullName(reporter),
                Reporter = MapUser(reporter),
                ReportedUserId = report.ReportedUserId,
                ReportedName = BuildFullName(reportedUser),
                Reported = MapUser(reportedUser),
                Reason = report.Reason,
                ScreenshotUrl = report.ScreenshotUrl,
                HubCode = report.HubCode,
                MessageId = report.MessageId,
                Status = report.Status,
                AdminNotes = report.AdminNotes,
                CreatedAt = report.CreatedAt,
                ResolvedAt = report.ResolvedAt,
                ResolvedByAdminId = report.ResolvedByAdminId
            };
        }

        private static string BuildFullName(ApplicationUser user)
        {
            if (user == null)
            {
                return "Unknown";
            }

            var fullName = $"{user.FirstName} {user.LastName}".Trim();
            return string.IsNullOrWhiteSpace(fullName) ? user.Email ?? "Unknown" : fullName;
        }

        private static ReportUserDto MapUser(ApplicationUser user)
        {
            return new ReportUserDto
            {
                Id = user?.Id ?? 0,
                Email = user?.Email ?? string.Empty,
                FullName = BuildFullName(user),
                ProfileImageUrl = user?.ProfileImageUrl ?? user?.PictureUrl ?? string.Empty
            };
        }
    }
}
