using DealHub.Application.Dtos.Common;
using DealHub.Application.Dtos.Responses.Notifications;
using DealHub.Application.Queries.Notifications;
using DealHub.Domain.Common;
using DealHub.Domain.Entities;
using DealHub.Domain.Enums;
using MediatR;
using Microsoft.AspNetCore.Identity;

namespace DealHub.Application.Features.Notifications.Handlers
{
    public class GetPendingRequestsQueryHandler : IRequestHandler<GetPendingRequestsQuery, PagedResult<PendingHubRequestDto>>
    {
        private readonly IGenericRepository<HubParticipant> _hubParticipantRepository;
        private readonly IGenericRepository<Domain.Entities.DealHub> _hubRepository;
        private readonly IGenericRepository<Offer> _offerRepository;
        private readonly UserManager<ApplicationUser> _userManager;

        public GetPendingRequestsQueryHandler(
            IGenericRepository<HubParticipant> hubParticipantRepository,
            IGenericRepository<Domain.Entities.DealHub> hubRepository,
            IGenericRepository<Offer> offerRepository,
            UserManager<ApplicationUser> userManager)
        {
            _hubParticipantRepository = hubParticipantRepository;
            _hubRepository = hubRepository;
            _offerRepository = offerRepository;
            _userManager = userManager;
        }

        public async Task<PagedResult<PendingHubRequestDto>> Handle(GetPendingRequestsQuery request, CancellationToken cancellationToken)
        {
            // 1. Get all hubs owned by the current user
            var ownedHubs = await _hubRepository.FindAsync(h => h.CreatedByUserId == request.UserId);
            var ownedHubIds = ownedHubs.Select(h => h.Id).ToList();

            if (!ownedHubIds.Any())
            {
                return new PagedResult<PendingHubRequestDto>
                {
                    Items = new List<PendingHubRequestDto>(),
                    TotalCount = 0,
                    Page = request.Page,
                    PageSize = request.PageSize,
                    TotalPages = 0
                };
            }

            // 2. Get all pending participants for owned hubs
            var allPendingParticipants = await _hubParticipantRepository.FindAsync(
                hp => ownedHubIds.Contains(hp.HubId) && hp.Status == ParticipantStatus.Pending);

            var totalCount = allPendingParticipants.Count();

            // 3. Apply pagination
            var pendingParticipants = allPendingParticipants
                .OrderByDescending(hp => hp.CreatedAt)
                .Skip((request.Page - 1) * request.PageSize)
                .Take(request.PageSize)
                .ToList();

            // 4. Build DTOs with user and hub details
            var items = new List<PendingHubRequestDto>();

            foreach (var participant in pendingParticipants)
            {
                var user = await _userManager.FindByIdAsync(participant.UserId.ToString());
                var hub = ownedHubs.FirstOrDefault(h => h.Id == participant.HubId);
                Offer? offer = null;
                
                if (hub?.OfferId > 0)
                {
                    offer = await _offerRepository.GetByIdAsync(hub.OfferId);
                }

                var userName = user != null ? $"{user.FirstName} {user.LastName}".Trim() : "Unknown User";
                var initials = GetInitials(userName);

                items.Add(new PendingHubRequestDto
                {
                    Id = participant.Id,
                    UserId = participant.UserId,
                    UserName = userName,
                    UserEmail = user?.Email ?? "",
                    UserAvatar = initials,
                    UserProfileImageUrl = user?.ProfileImageUrl,
                    HubId = participant.HubId,
                    HubCode = hub?.HubCode ?? "",
                    HubName = hub?.Title ?? "Unknown Hub",
                    OfferId = hub?.OfferId ?? 0,
                    OfferTitle = offer?.Title ?? "Unknown Offer",
                    RequestedAt = participant.CreatedAt,
                    Message = null // HubParticipant doesn't have a message field currently
                });
            }

            return new PagedResult<PendingHubRequestDto>
            {
                Items = items,
                TotalCount = totalCount,
                Page = request.Page,
                PageSize = request.PageSize,
                TotalPages = (int)Math.Ceiling(totalCount / (double)request.PageSize)
            };
        }

        private static string GetInitials(string name)
        {
            if (string.IsNullOrWhiteSpace(name))
                return "??";

            var parts = name.Split(' ', StringSplitOptions.RemoveEmptyEntries);
            if (parts.Length >= 2)
                return $"{parts[0][0]}{parts[1][0]}".ToUpper();
            if (parts.Length == 1 && parts[0].Length >= 2)
                return $"{parts[0][0]}{parts[0][1]}".ToUpper();
            if (parts.Length == 1)
                return parts[0][0].ToString().ToUpper();
            
            return "??";
        }
    }
}
