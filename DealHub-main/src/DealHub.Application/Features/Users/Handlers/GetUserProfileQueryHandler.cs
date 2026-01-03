using MediatR;
using Microsoft.AspNetCore.Identity;
using DealHub.Application.Queries.Users;
using DealHub.Application.Dtos.Responses.Users;
using DealHub.Domain.Common;
using DealHub.Domain.Entities;
using DealHub.Domain.Enums;

namespace DealHub.Application.Features.Users.Handlers
{
    public class GetUserProfileQueryHandler : IRequestHandler<GetUserProfileQuery, UserProfileDto>
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IGenericRepository<HubParticipant> _hubParticipantRepository;
        private readonly IGenericRepository<Offer> _offerRepository;
        private readonly IGenericRepository<Governorate> _governorateRepository;
        private readonly IGenericRepository<City> _cityRepository;

        public GetUserProfileQueryHandler(
            UserManager<ApplicationUser> userManager,
            IGenericRepository<HubParticipant> hubParticipantRepository,
            IGenericRepository<Offer> offerRepository,
            IGenericRepository<Governorate> governorateRepository,
            IGenericRepository<City> cityRepository)
        {
            _userManager = userManager;
            _hubParticipantRepository = hubParticipantRepository;
            _offerRepository = offerRepository;
            _governorateRepository = governorateRepository;
            _cityRepository = cityRepository;
        }

        public async Task<UserProfileDto> Handle(GetUserProfileQuery request, CancellationToken cancellationToken)
        {
            var user = await _userManager.FindByIdAsync(request.UserId.ToString());
            if (user == null)
                throw new Exception("User not found");

            // Get governorate and city names
            string governorateName = "";
            string cityName = "";

            if (user.GovernorateId.HasValue)
            {
                var governorate = await _governorateRepository.GetByIdAsync(user.GovernorateId.Value);
                governorateName = governorate?.NameEn ?? "";
            }

            if (user.CityId.HasValue)
            {
                var city = await _cityRepository.GetByIdAsync(user.CityId.Value);
                cityName = city?.NameEn ?? "";
            }

            // Calculate hubs count (active participation)
            var hubsCount = await _hubParticipantRepository
                .CountAsync(hp => hp.UserId == request.UserId && hp.Status == ParticipantStatus.Active);

            // Calculate offers count (created by user)
            var offersCount = await _offerRepository
                .CountAsync(o => o.CreatedByUserId == request.UserId && !o.IsDeleted);

            // Get user roles
            var roles = await _userManager.GetRolesAsync(user);

            var profile = new UserProfileDto
            {
                Id = user.Id,
                Email = user.Email ?? "",
                FirstName = user.FirstName ?? "",
                LastName = user.LastName ?? "",
                FullName = $"{user.FirstName} {user.LastName}".Trim(),
                PhoneNumber = user.PhoneNumber ?? "",
                GovernorateId = user.GovernorateId,
                GovernorateName = governorateName,
                CityId = user.CityId,
                CityName = cityName,
                ProfilePhotoUrl = user.ProfileImageUrl ?? user.PictureUrl ?? "",
                Role = roles.FirstOrDefault() ?? "User",
                EmailConfirmed = user.EmailConfirmed,
                HubsCount = hubsCount,
                OffersCount = offersCount,
                CreatedAt = user.CreatedAt
            };

            return profile;
        }
    }
}
