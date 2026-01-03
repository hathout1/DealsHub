using MediatR;
using DealHub.Application.Dtos.Responses.Hubs;
using DealHub.Application.Queries.Hubs;
using DealHub.Domain.Entities;
using DealHub.Domain.Common;
using HubEntity = DealHub.Domain.Entities.DealHub;

namespace DealHub.Application.Features.Hubs.Handlers
{
    public class GetHubParticipantsQueryHandler : IRequestHandler<GetHubParticipantsQuery, IEnumerable<HubParticipantDto>>
    {
        private readonly IUnitOfWork _unitOfWork;

        public GetHubParticipantsQueryHandler(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IEnumerable<HubParticipantDto>> Handle(GetHubParticipantsQuery request, CancellationToken cancellationToken)
        {
            var hubs = await _unitOfWork.Hubs.GetAllAsync();
            
            // Support lookup by both HubCode (string) and Id (numeric)
            HubEntity? hub;
            if (int.TryParse(request.HubCode, out var hubId))
            {
                hub = hubs.FirstOrDefault(h => h.Id == hubId) 
                    ?? hubs.FirstOrDefault(h => h.HubCode == request.HubCode);
            }
            else
            {
                hub = hubs.FirstOrDefault(h => h.HubCode == request.HubCode);
            }

            if (hub == null)
                throw new KeyNotFoundException($"Hub with code/id {request.HubCode} not found");

            // Get all offers and hubs for counting per user
            var allOffers = await _unitOfWork.Offers.GetAllAsync();
            var allHubs = await _unitOfWork.Hubs.GetAllAsync();

            return hub.Participants?.Select(p =>
            {
                var user = p.User;
                
                return new HubParticipantDto
                {
                    UserId = p.UserId,
                    UserName = user != null ? $"{user.FirstName} {user.LastName}" : "Unknown",
                    Email = user?.Email,
                    PhoneNumber = user?.PhoneNumber,
                    ProfileImageUrl = user?.ProfileImageUrl,
                    IsOwner = p.IsOwner,
                    JoinedAt = p.CreatedAt,
                    Status = p.Status,
                    
                    // Location details
                    GovernorateId = user?.GovernorateId,
                    GovernorateName = user?.Governorate?.NameEn,
                    CityId = user?.CityId,
                    CityName = user?.City?.NameEn,
                    
                    // Activity & verification
                    LastLoginAt = user?.LastLoginAt,
                    EmailConfirmed = user?.EmailConfirmed ?? false,
                    MemberSince = user?.CreatedAt,
                    
                    // User statistics - count total offers and hubs created by this user
                    TotalOffers = allOffers.Count(o => o.CreatedBy != null && o.CreatedBy.Id == p.UserId),
                    TotalHubs = allHubs.Count(h => h.CreatedBy != null && h.CreatedBy.Id == p.UserId)
                };
            }).OrderByDescending(p => p.IsOwner).ThenBy(p => p.JoinedAt).ToList() 
            ?? new List<HubParticipantDto>();
        }
    }
}
