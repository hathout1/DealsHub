using MediatR;
using DealHub.Application.Commands.Hubs;
using DealHub.Application.Dtos.Responses.Hubs;
using DealHub.Domain.Entities;
using DealHub.Domain.Common;
using DealHub.Domain.Enums;
using Microsoft.AspNetCore.Identity;
using DealHub.Application.Interfaces.Services;
using HubEntity = DealHub.Domain.Entities.DealHub;

namespace DealHub.Application.Features.Hubs.Handlers
{
    public class CreateHubCommandHandler : IRequestHandler<CreateHubCommand, HubDetailsDto>
    {
        private readonly IGenericRepository<HubEntity> _hubRepository;
        private readonly IGenericRepository<HubParticipant> _participantRepository;
        private readonly IGenericRepository<Offer> _offerRepository;
        private readonly IGenericRepository<Governorate> _governorateRepository;
        private readonly IGenericRepository<City> _cityRepository;
        private readonly IUnitOfWork _unitOfWork;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IUserStatusGuard _userStatusGuard;

        // Rate limit: 24 hours between hub creations (free users)
        private static readonly TimeSpan HubCreationCooldown = TimeSpan.FromHours(24);

        public CreateHubCommandHandler(
            IGenericRepository<HubEntity> hubRepository,
            IGenericRepository<HubParticipant> participantRepository,
            IGenericRepository<Offer> offerRepository,
            IGenericRepository<Governorate> governorateRepository,
            IGenericRepository<City> cityRepository,
            IUnitOfWork unitOfWork,
            UserManager<ApplicationUser> userManager,
            IUserStatusGuard userStatusGuard)
        {
            _hubRepository = hubRepository;
            _participantRepository = participantRepository;
            _offerRepository = offerRepository;
            _governorateRepository = governorateRepository;
            _cityRepository = cityRepository;
            _unitOfWork = unitOfWork;
            _userManager = userManager;
            _userStatusGuard = userStatusGuard;
        }

        public async Task<HubDetailsDto> Handle(CreateHubCommand request, CancellationToken cancellationToken)
        {
            // Ensure user is active and get user for rate limiting check
            var user = await _userStatusGuard.EnsureActiveUser(request.CreatorId);

            // Check rate limit (skip for premium users - placeholder)
            if (!IsPremiumUser(user) && user.LastHubCreatedAt.HasValue)
            {
                var timeSinceLastHub = DateTime.UtcNow - user.LastHubCreatedAt.Value;
                if (timeSinceLastHub < HubCreationCooldown)
                {
                    var remainingTime = HubCreationCooldown - timeSinceLastHub;
                    throw new InvalidOperationException(
                        $"You can only create one hub every 24 hours. Please wait {remainingTime.Hours} hours and {remainingTime.Minutes} minutes.");
                }
            }

            var hub = new HubEntity
            {
                OfferId = request.OfferId,
                HubCode = request.HubCode,
                Title = request.Title,
                MaxParticipants = request.MaxParticipants,
                CurrentParticipants = 1,
                IsPrivate = request.IsPrivate,
                MeetupLocation = request.MeetupLocation,
                MeetupDate = request.MeetupDate,
                Notes = request.Notes,
                GovernorateId = request.GovernorateId,
                CityId = request.CityId,
                Status = HubStatus.Open,
                CreatedByUserId = request.CreatorId
            };

            await _hubRepository.AddAsync(hub);
            
            // Save hub first to get the generated ID
            await _unitOfWork.SaveChangesAsync();

            // Add creator as participant (owner is always Active, not Pending)
            var participant = new HubParticipant
            {
                HubId = hub.Id,  // Now hub.Id is set after save
                UserId = request.CreatorId,
                IsOwner = true,
                Status = ParticipantStatus.Active,
                JoinedAt = DateTime.UtcNow
            };

            await _participantRepository.AddAsync(participant);
            await _unitOfWork.SaveChangesAsync();

            // Update user's last hub creation time
            user.LastHubCreatedAt = DateTime.UtcNow;
            await _userManager.UpdateAsync(user);

            // Fetch actual names for the response
            var offer = await _offerRepository.GetByIdAsync(hub.OfferId);
            var governorate = await _governorateRepository.GetByIdAsync(hub.GovernorateId);
            var city = hub.CityId.HasValue ? await _cityRepository.GetByIdAsync(hub.CityId.Value) : null;

            return new HubDetailsDto
            {
                Id = hub.Id,
                OfferId = hub.OfferId,
                OfferTitle = offer?.Title ?? "Unknown Offer",
                HubCode = hub.HubCode,
                Title = hub.Title,
                GovernorateId = hub.GovernorateId,
                MaxParticipants = hub.MaxParticipants,
                CurrentParticipants = hub.CurrentParticipants,
                Status = hub.Status,
                IsPrivate = hub.IsPrivate,
                MeetupLocation = hub.MeetupLocation,
                MeetupDate = hub.MeetupDate,
                Notes = hub.Notes,
                GovernorateName = governorate?.NameEn ?? "Unknown",
                CityName = city?.NameEn,
                CreatedAt = hub.CreatedAt,
                CreatedByName = $"{user.FirstName} {user.LastName}",
                Participants = new List<HubParticipantDto> 
                { 
                    new HubParticipantDto 
                    { 
                        UserId = request.CreatorId, 
                        UserName = $"{user.FirstName} {user.LastName}", 
                        ProfileImageUrl = user.ProfileImageUrl,
                        IsOwner = true, 
                        Status = ParticipantStatus.Active, 
                        JoinedAt = DateTime.UtcNow 
                    } 
                }
            };
        }

        /// <summary>
        /// Check if user is a premium subscriber (placeholder - always returns false for now)
        /// </summary>
        private bool IsPremiumUser(ApplicationUser user)
        {
            // Premium feature placeholder - will be implemented later
            // For now, check subscription tier but always return false
            return user.SubscriptionTier != SubscriptionTier.Free && 
                   user.SubscriptionExpiresAt.HasValue && 
                   user.SubscriptionExpiresAt.Value > DateTime.UtcNow;
        }
    }
}