using MediatR;
using DealHub.Application.Queries.Hubs;
using DealHub.Application.Dtos.Common;
using DealHub.Application.Dtos.Responses.Hubs;
using DealHub.Domain.Common;
using DealHub.Domain.Entities;
using DealHub.Domain.Enums;
using AutoMapper;
using System.Linq;

namespace DealHub.Application.Features.Hubs.Handlers
{
    public class GetMyHubsQueryHandler : IRequestHandler<GetMyHubsQuery, PagedResult<MyHubDto>>
    {
        private readonly IGenericRepository<HubParticipant> _hubParticipantRepository;
        private readonly IGenericRepository<DealHub.Domain.Entities.DealHub> _hubRepository;
        private readonly IGenericRepository<HubMessage> _hubMessageRepository;
        private readonly IGenericRepository<Offer> _offerRepository;
        private readonly IMapper _mapper;

        public GetMyHubsQueryHandler(
            IGenericRepository<HubParticipant> hubParticipantRepository,
            IGenericRepository<DealHub.Domain.Entities.DealHub> hubRepository,
            IGenericRepository<HubMessage> hubMessageRepository,
            IGenericRepository<Offer> offerRepository,
            IMapper mapper)
        {
            _hubParticipantRepository = hubParticipantRepository;
            _hubRepository = hubRepository;
            _hubMessageRepository = hubMessageRepository;
            _offerRepository = offerRepository;
            _mapper = mapper;
        }

        public async Task<PagedResult<MyHubDto>> Handle(GetMyHubsQuery request, CancellationToken cancellationToken)
        {
            // Get hubs where user is participant
            var participantHubIds = await _hubParticipantRepository
                .FindAsync(hp => hp.UserId == request.UserId && hp.Status == ParticipantStatus.Active);

            var hubIds = participantHubIds.Select(hp => hp.HubId).ToList();

            if (hubIds.Count == 0)
            {
                return new PagedResult<MyHubDto>
                {
                    Items = new List<MyHubDto>(),
                    TotalCount = 0,
                    Page = request.Page,
                    PageSize = request.PageSize,
                    TotalPages = 0
                };
            }

            // Get hubs with details
            var totalCount = hubIds.Count;
            var allHubs = await _hubRepository
                .FindAsync(h => hubIds.Contains(h.Id) && !h.IsDeleted);
            
            var hubs = allHubs
                .Skip((request.Page - 1) * request.PageSize)
                .Take(request.PageSize)
                .ToList();

            // Load offers for the hubs (since navigation property isn't eager loaded)
            var offerIds = hubs.Select(h => h.OfferId).Distinct().ToList();
            var offersResult = await _offerRepository.FindAsync(o => offerIds.Contains(o.Id));
            var offers = offersResult.ToDictionary(o => o.Id, o => o);

            var result = new List<MyHubDto>();

            foreach (var hub in hubs)
            {
                // Get offer for this hub
                var offer = offers.TryGetValue(hub.OfferId, out var o) ? o : null;

                // Get last message
                var messages = await _hubMessageRepository
                    .FindAsync(hm => hm.HubId == hub.Id && !hm.IsDeleted);
                
                var lastMessage = messages.OrderByDescending(hm => hm.SentAt).FirstOrDefault();

                // Count unread messages for user (simple approach: messages after user joined)
                var userJoinedAt = participantHubIds.FirstOrDefault(p => p.HubId == hub.Id)?.JoinedAt ?? DateTime.UtcNow;
                var unreadCount = await _hubMessageRepository
                    .CountAsync(hm => hm.HubId == hub.Id && !hm.IsDeleted && hm.SentAt > userJoinedAt);

                // Count members
                var membersCount = await _hubParticipantRepository
                    .CountAsync(hp => hp.HubId == hub.Id && hp.Status == ParticipantStatus.Active);

                // Check if user is owner
                var participant = participantHubIds.FirstOrDefault(p => p.HubId == hub.Id);
                var isOwner = participant?.IsOwner ?? false;

                result.Add(new MyHubDto
                {
                    Id = hub.Id,
                    Name = hub.Title,
                    Description = hub.Notes ?? "",
                    OfferId = hub.OfferId,
                    OfferTitle = offer?.Title ?? "Unknown",
                    OfferImageUrl = offer?.ImageUrls,
                    LastMessage = lastMessage != null ? "Message" : null,
                    LastMessageSender = lastMessage != null ? "User" : null,
                    LastActivityTime = lastMessage?.SentAt ?? (hub.UpdatedAt ?? DateTime.UtcNow),
                    UnreadCount = unreadCount,
                    Members = membersCount,
                    MaxMembers = hub.MaxParticipants,
                    Status = hub.Status.ToString(),
                    IsOwner = isOwner
                });
            }

            // Sort by last activity
            result = result.OrderByDescending(h => h.LastActivityTime).ToList();

            return new PagedResult<MyHubDto>
            {
                Items = result,
                TotalCount = totalCount,
                Page = request.Page,
                PageSize = request.PageSize,
                TotalPages = (int)Math.Ceiling(totalCount / (double)request.PageSize)
            };
        }
    }
}
