using MediatR;
using Microsoft.AspNetCore.Identity;
using DealHub.Application.Commands.Users;
using DealHub.Application.Dtos.Responses.Users;
using DealHub.Application.Queries.Users;
using DealHub.Domain.Common;
using DealHub.Domain.Entities;
using DealHub.Domain.Enums;
using Microsoft.AspNetCore.Hosting;

namespace DealHub.Application.Features.Users.Handlers
{
    /// <summary>
    /// Handler for updating user profile information
    /// </summary>
    public class UpdateProfileCommandHandler : IRequestHandler<UpdateProfileCommand, UserProfileDto>
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IGenericRepository<Governorate> _governorateRepository;
        private readonly IGenericRepository<City> _cityRepository;
        private readonly IGenericRepository<HubParticipant> _hubParticipantRepository;
        private readonly IGenericRepository<Offer> _offerRepository;

        public UpdateProfileCommandHandler(
            UserManager<ApplicationUser> userManager,
            IGenericRepository<Governorate> governorateRepository,
            IGenericRepository<City> cityRepository,
            IGenericRepository<HubParticipant> hubParticipantRepository,
            IGenericRepository<Offer> offerRepository)
        {
            _userManager = userManager;
            _governorateRepository = governorateRepository;
            _cityRepository = cityRepository;
            _hubParticipantRepository = hubParticipantRepository;
            _offerRepository = offerRepository;
        }

        public async Task<UserProfileDto> Handle(UpdateProfileCommand request, CancellationToken cancellationToken)
        {
            var user = await _userManager.FindByIdAsync(request.UserId.ToString());
            if (user == null)
                throw new Exception("User not found");

            // Update fields if provided
            if (!string.IsNullOrWhiteSpace(request.FirstName))
                user.FirstName = request.FirstName;

            if (!string.IsNullOrWhiteSpace(request.LastName))
                user.LastName = request.LastName;

            if (request.PhoneNumber != null)
                user.PhoneNumber = request.PhoneNumber;

            // Validate and update governorate
            if (request.GovernorateId.HasValue && request.GovernorateId.Value > 0)
            {
                var governorate = await _governorateRepository.GetByIdAsync(request.GovernorateId.Value);
                if (governorate == null)
                    throw new Exception("Invalid governorate");
                user.GovernorateId = request.GovernorateId.Value;
            }

            // Validate and update city (must belong to governorate)
            if (request.CityId.HasValue && request.CityId.Value > 0)
            {
                var city = await _cityRepository.GetByIdAsync(request.CityId.Value);
                if (city == null)
                    throw new Exception("Invalid city");
                
                // If governorate is being set, verify city belongs to it
                var govId = request.GovernorateId ?? user.GovernorateId;
                if (govId.HasValue && city.GovernorateId != govId.Value)
                    throw new Exception("City does not belong to the selected governorate");
                    
                user.CityId = request.CityId.Value;
            }

            user.UpdatedAt = DateTime.UtcNow;

            var result = await _userManager.UpdateAsync(user);
            if (!result.Succeeded)
                throw new Exception("Failed to update profile: " + string.Join(", ", result.Errors.Select(e => e.Description)));

            // Get updated profile with counts
            var governorateName = "";
            var cityName = "";

            if (user.GovernorateId.HasValue)
            {
                var gov = await _governorateRepository.GetByIdAsync(user.GovernorateId.Value);
                governorateName = gov?.NameEn ?? "";
            }

            if (user.CityId.HasValue)
            {
                var city = await _cityRepository.GetByIdAsync(user.CityId.Value);
                cityName = city?.NameEn ?? "";
            }

            var hubsCount = await _hubParticipantRepository
                .CountAsync(hp => hp.UserId == request.UserId && hp.Status == ParticipantStatus.Active);

            var offersCount = await _offerRepository
                .CountAsync(o => o.CreatedByUserId == request.UserId && !o.IsDeleted);

            var roles = await _userManager.GetRolesAsync(user);

            return new UserProfileDto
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
        }
    }

    /// <summary>
    /// Handler for uploading profile photo
    /// </summary>
    public class UpdateProfilePhotoCommandHandler : IRequestHandler<UpdateProfilePhotoCommand, ProfilePhotoResult>
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IWebHostEnvironment _environment;

        private static readonly string[] AllowedExtensions = { ".jpg", ".jpeg", ".png", ".gif", ".webp" };
        private const long MaxFileSize = 5 * 1024 * 1024; // 5MB

        public UpdateProfilePhotoCommandHandler(
            UserManager<ApplicationUser> userManager,
            IWebHostEnvironment environment)
        {
            _userManager = userManager;
            _environment = environment;
        }

        public async Task<ProfilePhotoResult> Handle(UpdateProfilePhotoCommand request, CancellationToken cancellationToken)
        {
            var user = await _userManager.FindByIdAsync(request.UserId.ToString());
            if (user == null)
                return new ProfilePhotoResult { Success = false, Message = "User not found" };

            var file = request.Photo;

            // Validate file
            if (file == null || file.Length == 0)
                return new ProfilePhotoResult { Success = false, Message = "No file provided" };

            if (file.Length > MaxFileSize)
                return new ProfilePhotoResult { Success = false, Message = "File size exceeds 5MB limit" };

            var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
            if (!AllowedExtensions.Contains(extension))
                return new ProfilePhotoResult { Success = false, Message = "Invalid file type. Allowed: jpg, jpeg, png, gif, webp" };

            // Delete old photo if exists
            if (!string.IsNullOrEmpty(user.ProfileImageUrl))
            {
                var oldPath = Path.Combine(_environment.WebRootPath, user.ProfileImageUrl.TrimStart('/'));
                if (File.Exists(oldPath))
                    File.Delete(oldPath);
            }

            // Create uploads directory if not exists
            var uploadsFolder = Path.Combine(_environment.WebRootPath, "uploads", "profiles");
            Directory.CreateDirectory(uploadsFolder);

            // Generate unique filename
            var fileName = $"{user.Id}_{Guid.NewGuid():N}{extension}";
            var filePath = Path.Combine(uploadsFolder, fileName);

            // Save file
            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream, cancellationToken);
            }

            // Update user
            var photoUrl = $"/uploads/profiles/{fileName}";
            user.ProfileImageUrl = photoUrl;
            user.UpdatedAt = DateTime.UtcNow;

            var result = await _userManager.UpdateAsync(user);
            if (!result.Succeeded)
            {
                // Clean up uploaded file
                if (File.Exists(filePath))
                    File.Delete(filePath);
                    
                return new ProfilePhotoResult { Success = false, Message = "Failed to update profile photo" };
            }

            return new ProfilePhotoResult 
            { 
                Success = true, 
                PhotoUrl = photoUrl,
                Message = "Profile photo updated successfully"
            };
        }
    }

    /// <summary>
    /// Handler for deleting profile photo
    /// </summary>
    public class DeleteProfilePhotoCommandHandler : IRequestHandler<DeleteProfilePhotoCommand, bool>
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IWebHostEnvironment _environment;

        public DeleteProfilePhotoCommandHandler(
            UserManager<ApplicationUser> userManager,
            IWebHostEnvironment environment)
        {
            _userManager = userManager;
            _environment = environment;
        }

        public async Task<bool> Handle(DeleteProfilePhotoCommand request, CancellationToken cancellationToken)
        {
            var user = await _userManager.FindByIdAsync(request.UserId.ToString());
            if (user == null)
                throw new Exception("User not found");

            // Delete photo file if exists (only local files, not external URLs)
            if (!string.IsNullOrEmpty(user.ProfileImageUrl) && !user.ProfileImageUrl.StartsWith("http"))
            {
                var filePath = Path.Combine(_environment.WebRootPath, user.ProfileImageUrl.TrimStart('/'));
                if (File.Exists(filePath))
                    File.Delete(filePath);
            }

            // Clear photo URL - set to empty string (column doesn't allow null)
            // If user has Google picture, fall back to it
            user.ProfileImageUrl = user.PictureUrl ?? "";
            user.UpdatedAt = DateTime.UtcNow;

            var result = await _userManager.UpdateAsync(user);
            return result.Succeeded;
        }
    }

    /// <summary>
    /// Handler for getting user statistics
    /// </summary>
    public class GetUserStatsQueryHandler : IRequestHandler<GetUserStatsQuery, UserStatsDto>
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IGenericRepository<DealHub.Domain.Entities.DealHub> _hubRepository;
        private readonly IGenericRepository<HubParticipant> _hubParticipantRepository;
        private readonly IGenericRepository<Offer> _offerRepository;

        public GetUserStatsQueryHandler(
            UserManager<ApplicationUser> userManager,
            IGenericRepository<DealHub.Domain.Entities.DealHub> hubRepository,
            IGenericRepository<HubParticipant> hubParticipantRepository,
            IGenericRepository<Offer> offerRepository)
        {
            _userManager = userManager;
            _hubRepository = hubRepository;
            _hubParticipantRepository = hubParticipantRepository;
            _offerRepository = offerRepository;
        }

        public async Task<UserStatsDto> Handle(GetUserStatsQuery request, CancellationToken cancellationToken)
        {
            var user = await _userManager.FindByIdAsync(request.UserId.ToString());
            if (user == null)
                throw new Exception("User not found");

            // Hubs created by user
            var hubsCreated = await _hubRepository
                .CountAsync(h => h.CreatedByUserId == request.UserId && !h.IsDeleted);

            // Hubs joined (as participant, not creator)
            var hubsJoined = await _hubParticipantRepository
                .CountAsync(hp => hp.UserId == request.UserId && hp.Status == ParticipantStatus.Active);

            // Active hubs (user is participating in)
            var activeHubs = await _hubParticipantRepository
                .CountAsync(hp => hp.UserId == request.UserId && 
                           hp.Status == ParticipantStatus.Active &&
                           hp.Hub != null && 
                           (hp.Hub.Status == HubStatus.Open || hp.Hub.Status == HubStatus.InProgress));

            // Completed hubs
            var completedHubs = await _hubParticipantRepository
                .CountAsync(hp => hp.UserId == request.UserId && 
                           hp.Status == ParticipantStatus.Active &&
                           hp.Hub != null && 
                           hp.Hub.Status == HubStatus.Completed);

            // Offers created
            var offersCreated = await _offerRepository
                .CountAsync(o => o.CreatedByUserId == request.UserId && !o.IsDeleted);

            // Active offers
            var activeOffers = await _offerRepository
                .CountAsync(o => o.CreatedByUserId == request.UserId && 
                           !o.IsDeleted && 
                           o.Status == OfferStatus.Active);

            // Total participants in user's hubs
            var userHubs = await _hubRepository
                .FindAsync(h => h.CreatedByUserId == request.UserId && !h.IsDeleted);
            
            var hubIds = userHubs.Select(h => h.Id).ToList();
            var totalParticipants = hubIds.Any() 
                ? await _hubParticipantRepository.CountAsync(hp => hubIds.Contains(hp.HubId) && hp.Status == ParticipantStatus.Active)
                : 0;

            // Calculate total savings (sum of discounts from completed hubs)
            // For simplicity, calculate based on completed hubs user participated in
            decimal totalSavings = 0;
            // This would require joining with Offers to calculate actual savings
            // For now, return 0 - can be enhanced later

            return new UserStatsDto
            {
                UserId = request.UserId,
                HubsCreated = hubsCreated,
                HubsJoined = hubsJoined,
                ActiveHubs = activeHubs,
                CompletedHubs = completedHubs,
                OffersCreated = offersCreated,
                ActiveOffers = activeOffers,
                TotalSavings = totalSavings,
                TotalParticipants = totalParticipants,
                MemberSince = user.CreatedAt
            };
        }
    }
}
