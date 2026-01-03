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
    public class ResolveReportCommandHandler : IRequestHandler<ResolveReportCommand, ReportDto>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IUserStatusGuard _userStatusGuard;
        private readonly IHubNotificationService _hubNotificationService;

        public ResolveReportCommandHandler(
            IUnitOfWork unitOfWork,
            UserManager<ApplicationUser> userManager,
            IUserStatusGuard userStatusGuard,
            IHubNotificationService hubNotificationService)
        {
            _unitOfWork = unitOfWork;
            _userManager = userManager;
            _userStatusGuard = userStatusGuard;
            _hubNotificationService = hubNotificationService;
        }

        public async Task<ReportDto> Handle(ResolveReportCommand request, CancellationToken cancellationToken)
        {
            var report = await _unitOfWork.UserReports.GetByIdAsync(request.ReportId);
            if (report == null)
                throw new KeyNotFoundException("Report not found");

            if (report.Status != ReportStatus.Open)
                throw new InvalidOperationException("Report is already resolved");

            var reportedUser = await _userManager.FindByIdAsync(report.ReportedUserId.ToString());
            if (reportedUser == null)
                throw new KeyNotFoundException("Reported user not found");

            var action = request.Action?.ToLowerInvariant();
            if (action == "suspend")
            {
                reportedUser.Status = UserStatus.Suspended;
                reportedUser.SuspensionReason = string.IsNullOrWhiteSpace(request.SuspensionReason)
                    ? report.Reason
                    : request.SuspensionReason;
                reportedUser.SuspendedAt = DateTime.UtcNow;
                reportedUser.UpdatedAt = DateTime.UtcNow;
                var updateResult = await _userManager.UpdateAsync(reportedUser);
                if (!updateResult.Succeeded)
                    throw new InvalidOperationException("Failed to suspend user");

                report.Status = ReportStatus.Resolved;
                report.AdminNotes = request.AdminNotes ?? string.Empty;
                report.ResolvedAt = DateTime.UtcNow;
                report.ResolvedByAdminId = request.AdminUserId;
            }
            else if (action == "dismiss")
            {
                report.Status = ReportStatus.Dismissed;
                report.AdminNotes = request.AdminNotes ?? string.Empty;
                report.ResolvedAt = DateTime.UtcNow;
                report.ResolvedByAdminId = request.AdminUserId;
            }
            else
            {
                throw new InvalidOperationException("Invalid action. Use suspend or dismiss");
            }

            _unitOfWork.UserReports.Update(report);
            await _unitOfWork.SaveChangesAsync();

            // Notify admins in real-time about resolution outcome
            var suspended = report.Status == ReportStatus.Resolved && action == "suspend";
            await _hubNotificationService.NotifyReportResolvedAsync(report.Id, suspended);

            var reporter = await _userManager.FindByIdAsync(report.ReporterUserId.ToString());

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
