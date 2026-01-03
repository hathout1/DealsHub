using DealHub.Application.Dtos.Responses.Reports;
using DealHub.Application.Queries.Reports;
using DealHub.Domain.Common;
using DealHub.Domain.Entities;
using DealHub.Domain.Enums;
using MediatR;
using Microsoft.AspNetCore.Identity;

namespace DealHub.Application.Features.Reports.Handlers
{
    public class PaginatedReportsResponse
    {
        public IEnumerable<ReportDto> Items { get; set; }
        public int TotalCount { get; set; }
        public int Page { get; set; }
        public int PageSize { get; set; }
        public int TotalPages { get; set; }
    }

    public class GetReportsQueryHandler : IRequestHandler<GetReportsQuery, PaginatedReportsResponse>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly UserManager<ApplicationUser> _userManager;

        public GetReportsQueryHandler(IUnitOfWork unitOfWork, UserManager<ApplicationUser> userManager)
        {
            _unitOfWork = unitOfWork;
            _userManager = userManager;
        }

        public async Task<PaginatedReportsResponse> Handle(GetReportsQuery request, CancellationToken cancellationToken)
        {
            var reports = await _unitOfWork.UserReports.GetAllAsync();
            var filtered = request.Status.HasValue
                ? reports.Where(r => r.Status == request.Status.Value)
                : reports;

            var totalCount = filtered.Count();
            var page = request.Page ?? 1;
            var pageSize = request.PageSize ?? 20;
            var totalPages = (int)Math.Ceiling(totalCount / (double)pageSize);

            var paginatedReports = filtered
                .OrderByDescending(r => r.CreatedAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToList();

            var userIds = paginatedReports.SelectMany(r => new[] { r.ReporterUserId, r.ReportedUserId, r.ResolvedByAdminId ?? 0 })
                                  .Where(id => id > 0)
                                  .Distinct()
                                  .ToList();

            var users = new Dictionary<int, ApplicationUser>();
            foreach (var id in userIds)
            {
                var user = await _userManager.FindByIdAsync(id.ToString());
                if (user != null)
                {
                    users[id] = user;
                }
            }

            var items = paginatedReports
                .Select(r =>
                {
                    users.TryGetValue(r.ReporterUserId, out var reporterUser);
                    users.TryGetValue(r.ReportedUserId, out var reportedUser);
                    var reporterDto = MapUser(reporterUser);
                    var reportedDto = MapUser(reportedUser);

                    return new ReportDto
                    {
                        Id = r.Id,
                        ReporterUserId = r.ReporterUserId,
                        ReporterName = reporterDto.FullName,
                        Reporter = reporterDto,
                        ReportedUserId = r.ReportedUserId,
                        ReportedName = reportedDto.FullName,
                        Reported = reportedDto,
                        Reason = r.Reason,
                        ScreenshotUrl = r.ScreenshotUrl,
                        HubCode = r.HubCode,
                        MessageId = r.MessageId,
                        Status = r.Status,
                        AdminNotes = r.AdminNotes,
                        CreatedAt = r.CreatedAt,
                        ResolvedAt = r.ResolvedAt,
                        ResolvedByAdminId = r.ResolvedByAdminId
                    };
                })
                .ToList();

            return new PaginatedReportsResponse
            {
                Items = items,
                TotalCount = totalCount,
                Page = page,
                PageSize = pageSize,
                TotalPages = totalPages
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
