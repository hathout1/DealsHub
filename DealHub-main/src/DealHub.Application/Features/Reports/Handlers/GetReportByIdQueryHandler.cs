using DealHub.Application.Dtos.Responses.Reports;
using DealHub.Application.Queries.Reports;
using DealHub.Domain.Common;
using DealHub.Domain.Entities;
using MediatR;
using Microsoft.AspNetCore.Identity;

namespace DealHub.Application.Features.Reports.Handlers
{
    public class GetReportByIdQueryHandler : IRequestHandler<GetReportByIdQuery, ReportDto>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly UserManager<ApplicationUser> _userManager;

        public GetReportByIdQueryHandler(IUnitOfWork unitOfWork, UserManager<ApplicationUser> userManager)
        {
            _unitOfWork = unitOfWork;
            _userManager = userManager;
        }

        public async Task<ReportDto> Handle(GetReportByIdQuery request, CancellationToken cancellationToken)
        {
            var report = await _unitOfWork.UserReports.GetByIdAsync(request.ReportId);
            if (report == null)
                throw new KeyNotFoundException("Report not found");

            var reporter = await _userManager.FindByIdAsync(report.ReporterUserId.ToString());
            var reported = await _userManager.FindByIdAsync(report.ReportedUserId.ToString());

            return new ReportDto
            {
                Id = report.Id,
                ReporterUserId = report.ReporterUserId,
                ReporterName = BuildFullName(reporter),
                Reporter = MapUser(reporter),
                ReportedUserId = report.ReportedUserId,
                ReportedName = BuildFullName(reported),
                Reported = MapUser(reported),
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
