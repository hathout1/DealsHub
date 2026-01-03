using MediatR;
using DealHub.Application.Dtos.Responses.Hubs;
using DealHub.Application.Queries.Hubs;
using DealHub.Domain.Entities;
using DealHub.Domain.Common;
using DealHub.Domain.Enums;
using HubEntity = DealHub.Domain.Entities.DealHub;

namespace DealHub.Application.Features.Hubs.Handlers
{
    public class GetPendingParticipantsQueryHandler : IRequestHandler<GetPendingParticipantsQuery, IEnumerable<HubParticipantDto>>
    {
        private readonly IGenericRepository<HubEntity> _hubRepository;

        public GetPendingParticipantsQueryHandler(IGenericRepository<HubEntity> hubRepository)
        {
            _hubRepository = hubRepository;
        }

        public async Task<IEnumerable<HubParticipantDto>> Handle(GetPendingParticipantsQuery request, CancellationToken cancellationToken)
        {
            var hubs = await _hubRepository.GetAllAsync();
            
            // Try to find hub by code first, then by ID (for flexibility)
            var hub = hubs.FirstOrDefault(h => h.HubCode == request.HubCode);
            if (hub == null && int.TryParse(request.HubCode, out var hubId))
            {
                hub = hubs.FirstOrDefault(h => h.Id == hubId);
            }

            if (hub == null)
                throw new KeyNotFoundException($"Hub with code {request.HubCode} not found");

            // Verify requester is the hub owner
            var ownerParticipant = hub.Participants?.FirstOrDefault(p => p.UserId == request.RequestingUserId && p.IsOwner);
            if (ownerParticipant == null)
                throw new UnauthorizedAccessException("Only the hub owner can view pending participants");

            return hub.Participants?
                .Where(p => p.Status == ParticipantStatus.Pending)
                .Select(p => new HubParticipantDto
                {
                    UserId = p.UserId,
                    UserName = p.User != null ? $"{p.User.FirstName} {p.User.LastName}" : "Unknown",
                    ProfileImageUrl = p.User?.ProfileImageUrl,
                    IsOwner = false,
                    Status = p.Status,
                    JoinedAt = null  // Not joined yet
                })
                .OrderBy(p => p.UserId)
                .ToList() 
                ?? new List<HubParticipantDto>();
        }
    }
}
