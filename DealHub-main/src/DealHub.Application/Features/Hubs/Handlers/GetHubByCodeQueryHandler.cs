using MediatR;
using DealHub.Application.Dtos.Responses.Hubs;
using DealHub.Application.Queries.Hubs;
using DealHub.Domain.Entities;
using DealHub.Domain.Common;
using Microsoft.AspNetCore.Identity;
using HubEntity = DealHub.Domain.Entities.DealHub;

namespace DealHub.Application.Features.Hubs.Handlers
{
    public class GetHubByCodeQueryHandler : IRequestHandler<GetHubByCodeQuery, HubDetailsDto>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly UserManager<ApplicationUser> _userManager;

        public GetHubByCodeQueryHandler(IUnitOfWork unitOfWork, UserManager<ApplicationUser> userManager)
        {
            _unitOfWork = unitOfWork;
            _userManager = userManager;
        }

        public async Task<HubDetailsDto> Handle(GetHubByCodeQuery request, CancellationToken cancellationToken)
        {
            var hubs = await _unitOfWork.Hubs.GetAllAsync();
            
            // Support lookup by both HubCode (string) and Id (numeric)
            HubEntity? hub;
            if (int.TryParse(request.HubCode, out var hubId))
            {
                // If the parameter is numeric, search by ID first, then by HubCode
                hub = hubs.FirstOrDefault(h => h.Id == hubId) 
                    ?? hubs.FirstOrDefault(h => h.HubCode == request.HubCode);
            }
            else
            {
                // If not numeric, search by HubCode only
                hub = hubs.FirstOrDefault(h => h.HubCode == request.HubCode);
            }

            if (hub == null)
                throw new KeyNotFoundException($"Hub with code/id {request.HubCode} not found");

            // Load participants separately (exclude Left and Removed participants)
            var participants = await _unitOfWork.HubParticipants.FindAsync(p => 
                p.HubId == hub.Id && 
                p.Status != Domain.Enums.ParticipantStatus.Left && 
                p.Status != Domain.Enums.ParticipantStatus.Removed);
            var participantsList = participants.ToList();
            
            // Load related users for participants using UserManager
            var userIds = participantsList.Select(p => p.UserId).Distinct().ToList();
            var usersDict = new Dictionary<int, ApplicationUser>();
            var adminUserIds = new HashSet<int>();
            foreach (var userId in userIds)
            {
                var user = await _userManager.FindByIdAsync(userId.ToString());
                if (user != null)
                {
                    usersDict[userId] = user;
                    // Check if user is admin - they should not be visible in participant list
                    if (await _userManager.IsInRoleAsync(user, "Admin"))
                    {
                        adminUserIds.Add(userId);
                    }
                }
            }
            
            // Filter out admin users from participants - admins view invisibly
            participantsList = participantsList.Where(p => !adminUserIds.Contains(p.UserId)).ToList();

            // Load creator info
            ApplicationUser creator = null;
            if (hub.CreatedByUserId.HasValue)
            {
                creator = await _userManager.FindByIdAsync(hub.CreatedByUserId.Value.ToString());
            }
            
            // Load offer info
            var offer = await _unitOfWork.Offers.GetByIdAsync(hub.OfferId);
            
            // Load governorate and city
            var governorate = await _unitOfWork.Governorates.GetByIdAsync(hub.GovernorateId);
            City city = null;
            if (hub.CityId.HasValue)
            {
                city = await _unitOfWork.Cities.GetByIdAsync(hub.CityId.Value);
            }
            
            // Load messages count
            var messagesCount = await _unitOfWork.HubMessages.CountAsync(m => m.HubId == hub.Id);

            // Calculate IsUserParticipant
            bool isUserParticipant = false;
            if (request.CurrentUserId.HasValue)
            {
                isUserParticipant = participantsList.Any(p => p.UserId == request.CurrentUserId.Value)
                    || hub.CreatedByUserId == request.CurrentUserId.Value;
            }

            return new HubDetailsDto
            {
                Id = hub.Id,
                HubCode = hub.HubCode,
                Title = hub.Title,
                OfferId = hub.OfferId,
                OfferTitle = offer?.Title ?? "Unknown",
                GovernorateId = hub.GovernorateId,
                GovernorateName = governorate?.NameEn ?? "Unknown",
                CityId = hub.CityId,
                CityName = city?.NameEn ?? "Unknown",
                CurrentParticipants = hub.CurrentParticipants,
                MaxParticipants = hub.MaxParticipants,
                Status = hub.Status,
                MeetupDate = hub.MeetupDate,
                MeetupLocation = hub.MeetupLocation,
                Notes = hub.Notes,
                IsPrivate = hub.IsPrivate,
                CreatedAt = hub.CreatedAt,
                CompletedAt = hub.CompletedAt,
                CancelledAt = hub.CancelledAt,
                CreatedByUserId = hub.CreatedByUserId,
                CreatedByName = creator != null ? $"{creator.FirstName} {creator.LastName}" : "Unknown",
                IsUserParticipant = isUserParticipant,
                Participants = participantsList.Select(p => new HubParticipantDto
                {
                    UserId = p.UserId,
                    UserName = usersDict.ContainsKey(p.UserId) 
                        ? $"{usersDict[p.UserId].FirstName} {usersDict[p.UserId].LastName}" 
                        : "Unknown",
                    ProfileImageUrl = usersDict.ContainsKey(p.UserId) 
                        ? usersDict[p.UserId].ProfileImageUrl 
                        : null,
                    IsOwner = p.IsOwner,
                    Status = p.Status,
                    JoinedAt = p.JoinedAt ?? p.CreatedAt
                }).ToArray(),
                MessageCount = messagesCount
            };
        }
    }
}
