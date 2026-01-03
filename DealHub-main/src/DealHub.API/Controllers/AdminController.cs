using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using DealHub.Domain.Entities;
using DealHub.Domain.Enums;
using DealHub.Domain.Common;
using DealHub.Application.DTOs.Responses.Admin;
using DealHub.Application.DTOs.Requests.Admin;
using DealHub.Application.Commands.Hubs;
using DealHub.Application.Commands.Reports;
using DealHub.Application.Dtos.Requests.Reports;
using DealHub.Application.Queries.Reports;
using DealHub.Application.Services.VectorDb;
using AutoMapper;
using MediatR;
using Microsoft.Extensions.Logging;

namespace DealHub.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin")]
    public class AdminController : ControllerBase
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;
        private readonly IMediator _mediator;
        private readonly IVectorDbService _vectorDbService;
        private readonly ILogger<AdminController> _logger;

        public AdminController(
            UserManager<ApplicationUser> userManager,
            IUnitOfWork unitOfWork,
            IMapper mapper,
            IMediator mediator,
            IVectorDbService vectorDbService,
            ILogger<AdminController> logger)
        {
            _userManager = userManager;
            _unitOfWork = unitOfWork;
            _mapper = mapper;
            _mediator = mediator;
            _vectorDbService = vectorDbService;
            _logger = logger;
        }

        #region Dashboard

        /// <summary>
        /// Get admin dashboard statistics
        /// </summary>
        [HttpGet("dashboard")]
        public async Task<IActionResult> GetDashboard()
        {
            var now = DateTime.UtcNow;
            var today = now.Date;
            var weekAgo = today.AddDays(-7);
            var monthAgo = today.AddMonths(-1);

            // User stats
            var users = _userManager.Users.ToList();
            var totalUsers = users.Count;
            var activeUsers = users.Count(u => u.Status == UserStatus.Active);
            var suspendedUsers = users.Count(u => u.Status == UserStatus.Suspended);
            var newUsersToday = users.Count(u => u.CreatedAt.Date == today);
            var newUsersThisWeek = users.Count(u => u.CreatedAt >= weekAgo);
            var newUsersThisMonth = users.Count(u => u.CreatedAt >= monthAgo);

            // Offer stats
            var offers = await _unitOfWork.Offers.GetAllAsync();
            var offersList = offers.ToList();
            var totalOffers = offersList.Count;
            var pendingOffers = offersList.Count(o => o.Status == OfferStatus.PendingApproval && !o.IsDeleted);
            var activeOffers = offersList.Count(o => o.Status == OfferStatus.Active && !o.IsDeleted);
            var expiredOffers = offersList.Count(o => o.Status == OfferStatus.Expired || o.ValidUntil < now);

            // Hub stats
            var hubs = await _unitOfWork.Hubs.GetAllAsync();
            var hubsList = hubs.ToList();
            var totalHubs = hubsList.Count;
            var activeHubs = hubsList.Count(h => h.Status == HubStatus.Open || h.Status == HubStatus.InProgress);
            var completedHubs = hubsList.Count(h => h.Status == HubStatus.Completed);
            var cancelledHubs = hubsList.Count(h => h.Status == HubStatus.Cancelled);

            // Category stats
            var categories = await _unitOfWork.Categories.GetAllAsync();
            var categoriesList = categories.ToList();
            var totalCategories = categoriesList.Count;
            var activeCategories = categoriesList.Count(c => c.IsActive);

            return Ok(new AdminDashboardDto
            {
                TotalUsers = totalUsers,
                ActiveUsers = activeUsers,
                SuspendedUsers = suspendedUsers,
                NewUsersToday = newUsersToday,
                NewUsersThisWeek = newUsersThisWeek,
                NewUsersThisMonth = newUsersThisMonth,
                TotalOffers = totalOffers,
                ActiveOffers = activeOffers,
                DraftOffers = pendingOffers,
                ExpiredOffers = expiredOffers,
                TotalHubs = totalHubs,
                ActiveHubs = activeHubs,
                CompletedHubs = completedHubs,
                CancelledHubs = cancelledHubs,
                TotalCategories = totalCategories,
                ActiveCategories = activeCategories
            });
        }

        #endregion

        #region Chatbot / RAG

        /// <summary>
        /// Reindex all offers into the vector database (Supabase pgvector)
        /// </summary>
        [HttpPost("chatbot/reindex-offers")]
        public async Task<IActionResult> ReindexOffers()
        {
            try
            {
                _logger.LogInformation("Admin triggered offer reindex");
                await _vectorDbService.IndexOffersAsync();
                return Ok(new { message = "Reindex completed" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Reindex failed");
                return StatusCode(500, new { message = "Reindex failed", detail = ex.ToString() });
            }
        }

        #endregion

        #region User Management

        /// <summary>
        /// Get all users with pagination, search, and filters
        /// </summary>
        [HttpGet("users")]
        public async Task<IActionResult> GetAllUsers(
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 20,
            [FromQuery] string? search = null,
            [FromQuery] string? status = null,
            [FromQuery] string? role = null,
            [FromQuery] string? sortBy = "createdAt",
            [FromQuery] bool sortDesc = true)
        {
            var query = _userManager.Users.AsQueryable();

            // Search by email, name, or phone
            if (!string.IsNullOrEmpty(search))
            {
                search = search.ToLower();
                query = query.Where(u =>
                    u.Email!.ToLower().Contains(search) ||
                    u.FirstName.ToLower().Contains(search) ||
                    u.LastName.ToLower().Contains(search) ||
                    (u.PhoneNumber != null && u.PhoneNumber.Contains(search)));
            }

            // Filter by status
            if (!string.IsNullOrEmpty(status) && Enum.TryParse<UserStatus>(status, true, out var userStatus))
            {
                query = query.Where(u => u.Status == userStatus);
            }

            // Sort
            query = sortBy?.ToLower() switch
            {
                "email" => sortDesc ? query.OrderByDescending(u => u.Email) : query.OrderBy(u => u.Email),
                "firstname" => sortDesc ? query.OrderByDescending(u => u.FirstName) : query.OrderBy(u => u.FirstName),
                "lastname" => sortDesc ? query.OrderByDescending(u => u.LastName) : query.OrderBy(u => u.LastName),
                "status" => sortDesc ? query.OrderByDescending(u => u.Status) : query.OrderBy(u => u.Status),
                "lastlogin" => sortDesc ? query.OrderByDescending(u => u.LastLoginAt) : query.OrderBy(u => u.LastLoginAt),
                _ => sortDesc ? query.OrderByDescending(u => u.CreatedAt) : query.OrderBy(u => u.CreatedAt)
            };

            var total = query.Count();
            var users = query
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToList();

            // Prefetch aggregates and lookup data to avoid repeated queries
            var allOffers = await _unitOfWork.Offers.GetAllAsync();
            var allHubParticipants = await _unitOfWork.HubParticipants.GetAllAsync();
            var governorates = await _unitOfWork.Governorates.GetAllAsync();
            var cities = await _unitOfWork.Cities.GetAllAsync();

            var offerCountsByUser = allOffers
                .Where(o => !o.IsDeleted && o.CreatedByUserId.HasValue)
                .GroupBy(o => o.CreatedByUserId!.Value)
                .ToDictionary(g => g.Key, g => g.Count());

            var hubCountsByUser = allHubParticipants
                .Where(hp => !hp.IsDeleted && hp.Status == Domain.Enums.ParticipantStatus.Active)
                .GroupBy(hp => hp.UserId)
                .ToDictionary(g => g.Key, g => g.Count());

            // Get roles for each user
            var userDtos = new List<object>();
            foreach (var user in users)
            {
                var roles = await _userManager.GetRolesAsync(user);
                var userRole = roles.FirstOrDefault() ?? "User";

                // Filter by role if specified
                if (!string.IsNullOrEmpty(role) && !userRole.Equals(role, StringComparison.OrdinalIgnoreCase))
                    continue;

                var totalOffers = offerCountsByUser.TryGetValue(user.Id, out var offersCount) ? offersCount : 0;
                var totalHubs = hubCountsByUser.TryGetValue(user.Id, out var hubsCount) ? hubsCount : 0;
                var governorateName = ResolveGovName(governorates, user.GovernorateId);
                var cityName = ResolveCityName(cities, user.CityId);

                userDtos.Add(new
                {
                    id = user.Id,
                    email = user.Email,
                    firstName = user.FirstName,
                    lastName = user.LastName,
                    fullName = $"{user.FirstName} {user.LastName}",
                    phoneNumber = user.PhoneNumber,
                    profileImageUrl = user.ProfileImageUrl,
                    role = userRole,
                    status = user.Status.ToString(),
                    emailConfirmed = user.EmailConfirmed,
                    isGoogleAccount = user.IsGoogleAccount,
                    subscriptionTier = user.SubscriptionTier.ToString(),
                    createdAt = user.CreatedAt,
                    lastLoginAt = user.LastLoginAt,
                    governorateId = user.GovernorateId,
                    governorateName,
                    cityId = user.CityId,
                    cityName,
                    totalOffers,
                    totalHubs
                });
            }

            return Ok(new
            {
                items = userDtos,
                total,
                page,
                pageSize,
                totalPages = (int)Math.Ceiling(total / (double)pageSize)
            });
        }

        /// <summary>
        /// Get user details by ID (Admin only)
        /// </summary>
        [HttpGet("users/{id}")]
        public async Task<IActionResult> GetUser(int id)
        {
            var user = await _userManager.FindByIdAsync(id.ToString());
            if (user == null)
                return NotFound(new { message = "User not found" });

            var roles = await _userManager.GetRolesAsync(user);

            // Get counts for offers created and hubs joined by this user
            var allOffers = await _unitOfWork.Offers.GetAllAsync();
            var allHubParticipants = await _unitOfWork.HubParticipants.GetAllAsync();
            var governorates = await _unitOfWork.Governorates.GetAllAsync();
            var cities = await _unitOfWork.Cities.GetAllAsync();

            var totalOffers = allOffers.Count(o => !o.IsDeleted && o.CreatedByUserId == user.Id);
            var totalHubs = allHubParticipants.Count(hp => !hp.IsDeleted && hp.UserId == user.Id && hp.Status == Domain.Enums.ParticipantStatus.Active);
            var governorateName = ResolveGovName(governorates, user.GovernorateId);
            var cityName = ResolveCityName(cities, user.CityId);

            return Ok(new
            {
                id = user.Id,
                email = user.Email,
                firstName = user.FirstName,
                lastName = user.LastName,
                fullName = $"{user.FirstName} {user.LastName}",
                phoneNumber = user.PhoneNumber,
                profileImageUrl = user.ProfileImageUrl,
                role = roles.FirstOrDefault() ?? "User",
                status = user.Status.ToString(),
                emailConfirmed = user.EmailConfirmed,
                governorateId = user.GovernorateId,
                governorateName,
                cityId = user.CityId,
                cityName,
                subscriptionTier = user.SubscriptionTier.ToString(),
                isGoogleAccount = user.IsGoogleAccount,
                lastLoginAt = user.LastLoginAt,
                totalOffers = totalOffers,
                totalHubs = totalHubs
            });
        }

        /// <summary>
        /// Reset offer creation cooldown for a user (clears LastOfferCreatedAt)
        /// </summary>
        [HttpPost("users/{id}/reset-offer-cooldown")]
        public async Task<IActionResult> ResetOfferCooldown(int id)
        {
            var user = await _userManager.FindByIdAsync(id.ToString());
            if (user == null)
                return NotFound(new { message = "User not found" });

            user.LastOfferCreatedAt = null;
            user.UpdatedAt = DateTime.UtcNow;

            var result = await _userManager.UpdateAsync(user);
            if (!result.Succeeded)
                return BadRequest(new { message = "Failed to reset offer cooldown", errors = result.Errors.Select(e => e.Description) });

            return Ok(new { message = "Offer creation cooldown reset", userId = id });
        }

        private static string? ResolveGovName(IEnumerable<Governorate> governorates, int? id)
        {
            if (!id.HasValue) return null;
            var gov = governorates.FirstOrDefault(g => g.Id == id.Value);
            return gov?.NameEn ?? gov?.NameAr;
        }

        private static string? ResolveCityName(IEnumerable<City> cities, int? id)
        {
            if (!id.HasValue) return null;
            var city = cities.FirstOrDefault(c => c.Id == id.Value);
            return city?.NameEn ?? city?.NameAr;
        }

        private static string ResolveCategoryName(IEnumerable<Category> categories, int id)
        {
            var cat = categories.FirstOrDefault(c => c.Id == id);
            return cat?.NameEn ?? cat?.NameAr ?? "Unknown";
        }

        /// <summary>
        /// Reset hub creation cooldown for a user (clears LastHubCreatedAt)
        /// </summary>
        [HttpPost("users/{id}/reset-hub-cooldown")]
        public async Task<IActionResult> ResetHubCooldown(int id)
        {
            var user = await _userManager.FindByIdAsync(id.ToString());
            if (user == null)
                return NotFound(new { message = "User not found" });

            user.LastHubCreatedAt = null;
            user.UpdatedAt = DateTime.UtcNow;

            var result = await _userManager.UpdateAsync(user);
            if (!result.Succeeded)
                return BadRequest(new { message = "Failed to reset hub cooldown", errors = result.Errors.Select(e => e.Description) });

            return Ok(new { message = "Hub creation cooldown reset", userId = id });
        }

        /// <summary>
        /// Reset all cooldowns for a user (clears both LastOfferCreatedAt and LastHubCreatedAt)
        /// </summary>
        [HttpPost("users/{id}/reset-all-cooldowns")]
        public async Task<IActionResult> ResetAllCooldowns(int id)
        {
            var user = await _userManager.FindByIdAsync(id.ToString());
            if (user == null)
                return NotFound(new { message = "User not found" });

            user.LastOfferCreatedAt = null;
            user.LastHubCreatedAt = null;
            user.UpdatedAt = DateTime.UtcNow;

            var result = await _userManager.UpdateAsync(user);
            if (!result.Succeeded)
                return BadRequest(new { message = "Failed to reset cooldowns", errors = result.Errors.Select(e => e.Description) });

            return Ok(new { message = "All cooldowns reset successfully", userId = id });
        }

        /// <summary>
        /// Change user status (Active, Suspended, Deleted)
        /// </summary>
        [HttpPut("users/{id}/status")]
        public async Task<IActionResult> ChangeUserStatus(int id, [FromBody] ChangeUserStatusRequest request)
        {
            var user = await _userManager.FindByIdAsync(id.ToString());
            if (user == null)
                return NotFound(new { message = "User not found" });

            if (!Enum.TryParse<UserStatus>(request.Status, true, out var status))
                return BadRequest(new { message = "Invalid status. Allowed: Active, Inactive, Suspended, Deleted" });

            user.Status = status;
            user.UpdatedAt = DateTime.UtcNow;
            var result = await _userManager.UpdateAsync(user);

            if (!result.Succeeded)
                return BadRequest(new { message = "Failed to update user status", errors = result.Errors.Select(e => e.Description) });

            return Ok(new { message = $"User status changed to {status}", userId = id, status = status.ToString() });
        }

        /// <summary>
        /// Suspend a user (shortcut for changing status to Suspended)
        /// </summary>
        [HttpPut("users/{id}/suspend")]
        public async Task<IActionResult> SuspendUser(int id, [FromBody] SuspendUserRequest? request = null)
        {
            var user = await _userManager.FindByIdAsync(id.ToString());
            if (user == null)
                return NotFound(new { message = "User not found" });

            // Don't allow suspending yourself
            var currentUserId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
            if (currentUserId == id.ToString())
                return BadRequest(new { message = "Cannot suspend your own account" });

            user.Status = UserStatus.Suspended;
            user.SuspensionReason = request?.Reason ?? "No reason provided";
            user.SuspendedAt = DateTime.UtcNow;
            user.UpdatedAt = DateTime.UtcNow;
            var result = await _userManager.UpdateAsync(user);

            if (!result.Succeeded)
                return BadRequest(new { message = "Failed to suspend user", errors = result.Errors.Select(e => e.Description) });

            return Ok(new
            {
                message = "User suspended successfully",
                userId = id,
                status = "Suspended",
                reason = request?.Reason ?? "No reason provided"
            });
        }

        /// <summary>
        /// Activate a user (reactivate suspended user)
        /// </summary>
        [HttpPut("users/{id}/activate")]
        public async Task<IActionResult> ActivateUser(int id)
        {
            var user = await _userManager.FindByIdAsync(id.ToString());
            if (user == null)
                return NotFound(new { message = "User not found" });

            user.Status = UserStatus.Active;
            user.SuspensionReason = string.Empty;
            user.SuspendedAt = null;
            user.UpdatedAt = DateTime.UtcNow;
            var result = await _userManager.UpdateAsync(user);

            if (!result.Succeeded)
                return BadRequest(new { message = "Failed to activate user", errors = result.Errors.Select(e => e.Description) });

            return Ok(new { message = "User activated successfully", userId = id, status = "Active" });
        }

        /// <summary>
        /// Get user's activity (offers created, hubs joined/created)
        /// </summary>
        [HttpGet("users/{id}/activity")]
        public async Task<IActionResult> GetUserActivity(int id)
        {
            var user = await _userManager.FindByIdAsync(id.ToString());
            if (user == null)
                return NotFound(new { message = "User not found" });

            // Get user's offers
            var offers = await _unitOfWork.Offers.GetAllAsync();
            var userOffers = offers.Where(o => o.CreatedByUserId == id && !o.IsDeleted)
                .Select(o => new
                {
                    id = o.Id,
                    title = o.Title,
                    status = o.Status.ToString(),
                    createdAt = o.CreatedAt
                })
                .ToList();

            // Get user's created hubs
            var hubs = await _unitOfWork.Hubs.GetAllAsync();
            var userCreatedHubs = hubs.Where(h => h.CreatedByUserId == id && !h.IsDeleted)
                .Select(h => new
                {
                    hubCode = h.HubCode,
                    title = h.Title,
                    status = h.Status.ToString(),
                    createdAt = h.CreatedAt
                })
                .ToList();

            // Get hubs user is participating in
            var hubParticipants = await _unitOfWork.HubParticipants.GetAllAsync();
            var participatingHubIds = hubParticipants
                .Where(hp => hp.UserId == id)
                .Select(hp => hp.HubId)
                .ToList();

            var participatingHubs = hubs.Where(h => participatingHubIds.Contains(h.Id) && !h.IsDeleted)
                .Select(h => new
                {
                    hubCode = h.HubCode,
                    title = h.Title,
                    status = h.Status.ToString(),
                    createdAt = h.CreatedAt
                })
                .ToList();

            return Ok(new
            {
                userId = id,
                offersCreated = userOffers.Count,
                hubsCreated = userCreatedHubs.Count,
                hubsJoined = participatingHubs.Count,
                offers = userOffers,
                createdHubs = userCreatedHubs,
                joinedHubs = participatingHubs
            });
        }

        #endregion

        #region Reports

        [HttpGet("reports")]
        public async Task<IActionResult> GetReports([FromQuery] string? status = null, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
        {
            ReportStatus? reportStatus = null;
            if (!string.IsNullOrEmpty(status))
            {
                // Map frontend-friendly names to enum values
                var normalizedStatus = status.ToLowerInvariant() switch
                {
                    "pending" => "Open",
                    "open" => "Open",
                    "resolved" => "Resolved",
                    "dismissed" => "Dismissed",
                    _ => status
                };

                if (!Enum.TryParse<ReportStatus>(normalizedStatus, true, out var parsed))
                    return BadRequest(new { message = "Invalid status. Allowed: pending, open, resolved, dismissed" });
                reportStatus = parsed;
            }

            var result = await _mediator.Send(new GetReportsQuery
            {
                Status = reportStatus,
                Page = page,
                PageSize = pageSize
            });
            return Ok(result);
        }

        [HttpGet("reports/{id:int}")]
        public async Task<IActionResult> GetReportById(int id)
        {
            var result = await _mediator.Send(new GetReportByIdQuery { ReportId = id });
            return Ok(result);
        }

        [HttpPost("reports/{id:int}/resolve")]
        public async Task<IActionResult> ResolveReport(int id, [FromBody] ResolveReportDto dto)
        {
            var adminIdStr = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(adminIdStr, out var adminId))
                return Unauthorized(new { message = "Invalid user ID in token" });

            var command = new ResolveReportCommand
            {
                ReportId = id,
                Action = dto.Action,
                AdminNotes = dto.AdminNotes,
                SuspensionReason = dto.SuspensionReason,
                AdminUserId = adminId
            };

            var result = await _mediator.Send(command);
            return Ok(result);
        }

        /// <summary>
        /// Delete user (hard delete)
        /// </summary>
        [HttpDelete("users/{id}")]
        public async Task<IActionResult> DeleteUser(int id)
        {
            var user = await _userManager.FindByIdAsync(id.ToString());
            if (user == null)
                return NotFound(new { message = "User not found" });

            // Don't allow deleting yourself
            var currentUserId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
            if (currentUserId == id.ToString())
                return BadRequest(new { message = "Cannot delete your own account" });

            var result = await _userManager.DeleteAsync(user);

            if (!result.Succeeded)
                return BadRequest(new { message = "Failed to delete user", errors = result.Errors.Select(e => e.Description) });

            return Ok(new { message = "User deleted successfully", userId = id });
        }

        #endregion

        #region Offer Management

        /// <summary>
        /// Get all offers (including pending, rejected) for admin review
        /// </summary>
        [HttpGet("offers")]
        public async Task<IActionResult> GetAllOffers(
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 20,
            [FromQuery] string? status = null)
        {
            var offers = await _unitOfWork.Offers.GetAllAsync();
            var categories = await _unitOfWork.Categories.GetAllAsync();
            var query = offers.AsQueryable().Where(o => !o.IsDeleted);

            // Filter by status if provided
            if (!string.IsNullOrEmpty(status) && Enum.TryParse<OfferStatus>(status, true, out var offerStatus))
            {
                query = query.Where(o => o.Status == offerStatus);
            }

            var total = query.Count();
            var items = query
                .OrderByDescending(o => o.CreatedAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(o => new
                {
                    id = o.Id,
                    title = o.Title,
                    description = o.Description,
                    status = o.Status.ToString(),
                    originalPrice = o.OriginalPrice,
                    discountedPrice = o.DiscountedPrice,
                    discountPercentage = o.DiscountPercentage,
                    merchantName = o.MerchantName,
                    merchantContactInfo = o.MerchantContactInfo,
                    categoryId = o.CategoryId,
                    categoryName = ResolveCategoryName(categories, o.CategoryId),
                    imageUrls = o.ImageUrls,
                    validFrom = o.ValidFrom,
                    validUntil = o.ValidUntil,
                    createdAt = o.CreatedAt,
                    createdByUserId = o.CreatedByUserId
                })
                .ToList();

            return Ok(new
            {
                items,
                total,
                page,
                pageSize,
                totalPages = (int)Math.Ceiling(total / (double)pageSize)
            });
        }

        /// <summary>
        /// Get pending offers awaiting approval
        /// </summary>
        [HttpGet("offers/pending")]
        public async Task<IActionResult> GetPendingOffers([FromQuery] int page = 1, [FromQuery] int pageSize = 20)
        {
            var offers = await _unitOfWork.Offers.GetAllAsync();
            var categories = await _unitOfWork.Categories.GetAllAsync();
            var query = offers.AsQueryable()
                .Where(o => o.Status == OfferStatus.PendingApproval && !o.IsDeleted);

            var total = query.Count();
            var items = query
                .OrderBy(o => o.CreatedAt) // Oldest first (FIFO)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(o => new
                {
                    id = o.Id,
                    title = o.Title,
                    description = o.Description,
                    status = o.Status.ToString(),
                    originalPrice = o.OriginalPrice,
                    discountedPrice = o.DiscountedPrice,
                    discountPercentage = o.DiscountPercentage,
                    merchantName = o.MerchantName,
                    merchantContactInfo = o.MerchantContactInfo,
                    termsAndConditions = o.TermsAndConditions,
                    categoryId = o.CategoryId,
                    categoryName = ResolveCategoryName(categories, o.CategoryId),
                    imageUrls = o.ImageUrls,
                    validFrom = o.ValidFrom,
                    validUntil = o.ValidUntil,
                    createdAt = o.CreatedAt,
                    createdByUserId = o.CreatedByUserId
                })
                .ToList();

            return Ok(new
            {
                items,
                total,
                page,
                pageSize,
                totalPages = (int)Math.Ceiling(total / (double)pageSize)
            });
        }

        /// <summary>
        /// Approve an offer
        /// </summary>
        [HttpPut("offers/{id}/approve")]
        public async Task<IActionResult> ApproveOffer(int id)
        {
            var offer = await _unitOfWork.Offers.GetByIdAsync(id);
            if (offer == null || offer.IsDeleted)
                return NotFound(new { message = "Offer not found" });

            if (offer.Status != OfferStatus.PendingApproval)
                return BadRequest(new { message = $"Cannot approve offer with status '{offer.Status}'. Only PendingApproval offers can be approved." });

            offer.Status = OfferStatus.Active;
            offer.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.Offers.Update(offer);
            await _unitOfWork.SaveChangesAsync();

            return Ok(new { message = "Offer approved successfully", offerId = id, status = "Active" });
        }

        /// <summary>
        /// Reject an offer
        /// </summary>
        [HttpPut("offers/{id}/reject")]
        public async Task<IActionResult> RejectOffer(int id, [FromBody] ChangeOfferStatusRequest? request = null)
        {
            var offer = await _unitOfWork.Offers.GetByIdAsync(id);
            if (offer == null || offer.IsDeleted)
                return NotFound(new { message = "Offer not found" });

            if (offer.Status != OfferStatus.PendingApproval)
                return BadRequest(new { message = $"Cannot reject offer with status '{offer.Status}'. Only PendingApproval offers can be rejected." });

            offer.Status = OfferStatus.Rejected;
            offer.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.Offers.Update(offer);
            await _unitOfWork.SaveChangesAsync();

            return Ok(new
            {
                message = "Offer rejected",
                offerId = id,
                status = "Rejected",
                reason = request?.Reason ?? "No reason provided"
            });
        }

        /// <summary>
        /// Change offer status (generic)
        /// </summary>
        [HttpPut("offers/{id}/status")]
        public async Task<IActionResult> ChangeOfferStatus(int id, [FromBody] ChangeOfferStatusRequest request)
        {
            var offer = await _unitOfWork.Offers.GetByIdAsync(id);
            if (offer == null || offer.IsDeleted)
                return NotFound(new { message = "Offer not found" });

            if (!Enum.TryParse<OfferStatus>(request.Status, true, out var status))
                return BadRequest(new { message = "Invalid status. Allowed: PendingApproval, Active, Inactive, Expired, Rejected" });

            offer.Status = status;
            offer.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.Offers.Update(offer);
            await _unitOfWork.SaveChangesAsync();

            return Ok(new { message = $"Offer status changed to {status}", offerId = id, status = status.ToString() });
        }

        /// <summary>
        /// Delete offer (hard delete)
        /// </summary>
        [HttpDelete("offers/{id}")]
        public async Task<IActionResult> DeleteOffer(int id)
        {
            var offer = await _unitOfWork.Offers.GetByIdAsync(id);
            if (offer == null)
                return NotFound(new { message = "Offer not found" });

            // Soft delete
            offer.IsDeleted = true;
            offer.DeletedAt = DateTime.UtcNow;
            offer.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.Offers.Update(offer);
            await _unitOfWork.SaveChangesAsync();

            return Ok(new { message = "Offer deleted successfully", offerId = id });
        }

        #endregion

        #region Hub Management

        /// <summary>
        /// Get all hubs for admin
        /// </summary>
        [HttpGet("hubs")]
        public async Task<IActionResult> GetAllHubs(
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 20,
            [FromQuery] string? status = null)
        {
            var hubs = await _unitOfWork.Hubs.GetAllAsync();
            var query = hubs.AsQueryable().Where(h => !h.IsDeleted);

            if (!string.IsNullOrEmpty(status) && Enum.TryParse<HubStatus>(status, true, out var hubStatus))
            {
                query = query.Where(h => h.Status == hubStatus);
            }

            var total = query.Count();
            var pagedHubs = query
                .OrderByDescending(h => h.CreatedAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToList();

            // Load related data
            var offerIds = pagedHubs.Select(h => h.OfferId).Distinct().ToList();
            var userIds = pagedHubs.Where(h => h.CreatedByUserId.HasValue).Select(h => h.CreatedByUserId!.Value).Distinct().ToList();
            var hubIds = pagedHubs.Select(h => h.Id).ToList();

            // Get offers
            var allOffers = await _unitOfWork.Offers.GetAllAsync();
            var offers = allOffers.Where(o => offerIds.Contains(o.Id)).ToDictionary(o => o.Id, o => o);

            // Get users
            var users = new Dictionary<int, ApplicationUser>();
            foreach (var userId in userIds)
            {
                var user = await _userManager.FindByIdAsync(userId.ToString());
                if (user != null)
                    users[userId] = user;
            }

            // Get participants
            var allParticipants = await _unitOfWork.HubParticipants.GetAllAsync();
            var participantsByHub = allParticipants
                .Where(p => hubIds.Contains(p.HubId) && !p.IsDeleted)
                .GroupBy(p => p.HubId)
                .ToDictionary(g => g.Key, g => g.ToList());

            // Get messages count
            var allMessages = await _unitOfWork.HubMessages.GetAllAsync();
            var messageCountByHub = allMessages
                .Where(m => hubIds.Contains(m.HubId) && !m.IsDeleted)
                .GroupBy(m => m.HubId)
                .ToDictionary(g => g.Key, g => g.Count());

            var items = pagedHubs.Select(h =>
            {
                var offer = offers.TryGetValue(h.OfferId, out var o) ? o : null;
                var owner = h.CreatedByUserId.HasValue && users.TryGetValue(h.CreatedByUserId.Value, out var u) ? u : null;
                var hubParticipants = participantsByHub.TryGetValue(h.Id, out var p) ? p : new List<HubParticipant>();
                var messagesCount = messageCountByHub.TryGetValue(h.Id, out var mc) ? mc : 0;

                return new
                {
                    id = h.Id,
                    hubCode = h.HubCode,
                    name = h.Title,
                    title = h.Title,
                    status = h.Status.ToString(),
                    offerId = h.OfferId,
                    offerTitle = offer?.Title ?? "Unknown",
                    offerImageUrl = offer?.ImageUrls,
                    ownerId = h.CreatedByUserId,
                    ownerName = owner != null ? $"{owner.FirstName} {owner.LastName}" : "Unknown",
                    ownerEmail = owner?.Email ?? "Unknown",
                    governorateId = h.GovernorateId,
                    cityId = h.CityId,
                    maxParticipants = h.MaxParticipants,
                    currentParticipants = h.CurrentParticipants,
                    participantsCount = hubParticipants.Count(p => p.Status == ParticipantStatus.Active),
                    pendingParticipantsCount = hubParticipants.Count(p => p.Status == ParticipantStatus.Pending),
                    messagesCount = messagesCount,
                    meetupLocation = h.MeetupLocation,
                    meetupDate = h.MeetupDate,
                    isPrivate = h.IsPrivate,
                    createdAt = h.CreatedAt,
                    completedAt = h.CompletedAt,
                    cancelledAt = h.CancelledAt
                };
            }).ToList();

            return Ok(new
            {
                items,
                total,
                page,
                pageSize,
                totalPages = (int)Math.Ceiling(total / (double)pageSize)
            });
        }

        /// <summary>
        /// Change hub status
        /// </summary>
        [HttpPut("hubs/{hubCode}/status")]
        public async Task<IActionResult> ChangeHubStatus(string hubCode, [FromBody] ChangeHubStatusRequest request)
        {
            var hubs = await _unitOfWork.Hubs.GetAllAsync();
            var hub = hubs.FirstOrDefault(h => h.HubCode == hubCode && !h.IsDeleted);

            if (hub == null)
                return NotFound(new { message = "Hub not found" });

            if (!Enum.TryParse<HubStatus>(request.Status, true, out var status))
                return BadRequest(new { message = "Invalid status. Allowed: Open, InProgress, Completed, Cancelled" });

            hub.Status = status;
            hub.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.Hubs.Update(hub);
            await _unitOfWork.SaveChangesAsync();

            return Ok(new { message = $"Hub status changed to {status}", hubCode, status = status.ToString() });
        }

        /// <summary>
        /// Get hub details with participants and messages
        /// </summary>
        [HttpGet("hubs/{hubCode}")]
        public async Task<IActionResult> GetHubDetails(string hubCode)
        {
            var hubs = await _unitOfWork.Hubs.GetAllAsync();
            var hub = hubs.FirstOrDefault(h => h.HubCode == hubCode && !h.IsDeleted);

            if (hub == null)
                return NotFound(new { message = "Hub not found" });

            // Get offer details
            var offer = await _unitOfWork.Offers.GetByIdAsync(hub.OfferId);

            // Get creator details
            var creator = await _userManager.FindByIdAsync(hub.CreatedByUserId.ToString());

            // Get participants
            var hubParticipants = await _unitOfWork.HubParticipants.GetAllAsync();
            var participants = hubParticipants.Where(hp => hp.HubId == hub.Id).ToList();

            var participantDetails = new List<object>();
            foreach (var p in participants)
            {
                var user = await _userManager.FindByIdAsync(p.UserId.ToString());
                if (user != null)
                {
                    participantDetails.Add(new
                    {
                        userId = user.Id,
                        fullName = $"{user.FirstName} {user.LastName}",
                        email = user.Email,
                        profileImageUrl = user.ProfileImageUrl,
                        joinedAt = p.JoinedAt,
                        status = p.Status.ToString()
                    });
                }
            }

            // Get messages
            var hubMessages = await _unitOfWork.HubMessages.GetAllAsync();
            var messages = hubMessages
                .Where(m => m.HubId == hub.Id)
                .OrderByDescending(m => m.SentAt)
                .Take(50)
                .ToList();

            var messageDetails = new List<object>();
            foreach (var m in messages)
            {
                var sender = await _userManager.FindByIdAsync(m.UserId.ToString());
                messageDetails.Add(new
                {
                    id = m.Id,
                    userId = m.UserId,
                    senderName = sender != null ? $"{sender.FirstName} {sender.LastName}" : "Unknown",
                    message = m.MessageText,
                    sentAt = m.SentAt
                });
            }

            return Ok(new
            {
                hubCode = hub.HubCode,
                title = hub.Title,
                status = hub.Status.ToString(),
                offer = offer != null ? new
                {
                    id = offer.Id,
                    title = offer.Title,
                    status = offer.Status.ToString()
                } : null,
                creator = creator != null ? new
                {
                    id = creator.Id,
                    fullName = $"{creator.FirstName} {creator.LastName}",
                    email = creator.Email
                } : null,
                maxParticipants = hub.MaxParticipants,
                currentParticipants = hub.CurrentParticipants,
                meetupLocation = hub.MeetupLocation,
                meetupDate = hub.MeetupDate,
                notes = hub.Notes,
                createdAt = hub.CreatedAt,
                participants = participantDetails,
                recentMessages = messageDetails
            });
        }

        /// <summary>
        /// Remove a participant from a hub (Admin action)
        /// </summary>
        [HttpDelete("hubs/{hubCode}/participants/{userId}")]
        public async Task<IActionResult> RemoveParticipant(string hubCode, int userId)
        {
            var hubs = await _unitOfWork.Hubs.GetAllAsync();
            var hub = hubs.FirstOrDefault(h => h.HubCode == hubCode && !h.IsDeleted);

            if (hub == null)
                return NotFound(new { message = "Hub not found" });

            // Can't remove the creator
            if (hub.CreatedByUserId == userId)
                return BadRequest(new { message = "Cannot remove the hub creator. Delete the hub instead." });

            var hubParticipants = await _unitOfWork.HubParticipants.GetAllAsync();
            var participant = hubParticipants.FirstOrDefault(hp => hp.HubId == hub.Id && hp.UserId == userId);

            if (participant == null)
                return NotFound(new { message = "Participant not found in this hub" });

            _unitOfWork.HubParticipants.Remove(participant);

            // Update participant count
            hub.CurrentParticipants = Math.Max(0, hub.CurrentParticipants - 1);
            hub.UpdatedAt = DateTime.UtcNow;
            _unitOfWork.Hubs.Update(hub);

            await _unitOfWork.SaveChangesAsync();

            return Ok(new
            {
                message = "Participant removed successfully",
                hubCode,
                userId,
                currentParticipants = hub.CurrentParticipants
            });
        }

        /// <summary>
        /// Force complete a hub (Admin action)
        /// </summary>
        [HttpPut("hubs/{hubCode}/complete")]
        public async Task<IActionResult> ForceCompleteHub(string hubCode)
        {
            var hubs = await _unitOfWork.Hubs.GetAllAsync();
            var hub = hubs.FirstOrDefault(h => h.HubCode == hubCode && !h.IsDeleted);

            if (hub == null)
                return NotFound(new { message = "Hub not found" });

            hub.Status = HubStatus.Completed;
            hub.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.Hubs.Update(hub);
            await _unitOfWork.SaveChangesAsync();

            return Ok(new { message = "Hub marked as completed", hubCode, status = "Completed" });
        }

        /// <summary>
        /// Force cancel a hub (Admin action)
        /// </summary>
        [HttpPut("hubs/{hubCode}/cancel")]
        public async Task<IActionResult> ForceCancelHub(string hubCode, [FromBody] CancelHubRequest? request = null)
        {
            var hubs = await _unitOfWork.Hubs.GetAllAsync();
            var hub = hubs.FirstOrDefault(h => h.HubCode == hubCode && !h.IsDeleted);

            if (hub == null)
                return NotFound(new { message = "Hub not found" });

            hub.Status = HubStatus.Cancelled;
            hub.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.Hubs.Update(hub);
            await _unitOfWork.SaveChangesAsync();

            return Ok(new
            {
                message = "Hub cancelled",
                hubCode,
                status = "Cancelled",
                reason = request?.Reason ?? "Cancelled by admin"
            });
        }

        /// <summary>
        /// Delete hub
        /// </summary>
        [HttpDelete("hubs/{hubCode}")]
        public async Task<IActionResult> DeleteHub(string hubCode)
        {
            var hubs = await _unitOfWork.Hubs.GetAllAsync();
            var hub = hubs.FirstOrDefault(h => h.HubCode == hubCode);

            if (hub == null)
                return NotFound(new { message = "Hub not found" });

            hub.IsDeleted = true;
            hub.DeletedAt = DateTime.UtcNow;
            hub.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.Hubs.Update(hub);
            await _unitOfWork.SaveChangesAsync();

            return Ok(new { message = "Hub deleted successfully", hubCode });
        }

        #endregion

        #region Category Management

        /// <summary>
        /// Create a new category
        /// </summary>
        [HttpPost("categories")]
        public async Task<IActionResult> CreateCategory([FromBody] CreateCategoryRequest request)
        {
            var category = new Category
            {
                NameAr = request.NameAr,
                NameEn = request.NameEn,
                IconUrl = request.IconUrl ?? "",
                IsActive = request.IsActive
            };

            await _unitOfWork.Categories.AddAsync(category);
            await _unitOfWork.SaveChangesAsync();

            return CreatedAtAction(nameof(GetCategory), new { id = category.Id }, new
            {
                id = category.Id,
                nameAr = category.NameAr,
                nameEn = category.NameEn,
                iconUrl = category.IconUrl,
                isActive = category.IsActive
            });
        }

        /// <summary>
        /// Get category by ID
        /// </summary>
        [HttpGet("categories/{id}")]
        public async Task<IActionResult> GetCategory(int id)
        {
            var category = await _unitOfWork.Categories.GetByIdAsync(id);
            if (category == null)
                return NotFound(new { message = "Category not found" });

            return Ok(new
            {
                id = category.Id,
                nameAr = category.NameAr,
                nameEn = category.NameEn,
                iconUrl = category.IconUrl,
                isActive = category.IsActive
            });
        }

        /// <summary>
        /// Update category
        /// </summary>
        [HttpPut("categories/{id}")]
        public async Task<IActionResult> UpdateCategory(int id, [FromBody] UpdateCategoryRequest request)
        {
            var category = await _unitOfWork.Categories.GetByIdAsync(id);
            if (category == null)
                return NotFound(new { message = "Category not found" });

            if (!string.IsNullOrEmpty(request.NameAr))
                category.NameAr = request.NameAr;

            if (!string.IsNullOrEmpty(request.NameEn))
                category.NameEn = request.NameEn;

            if (request.IconUrl != null)
                category.IconUrl = request.IconUrl;

            if (request.IsActive.HasValue)
                category.IsActive = request.IsActive.Value;

            _unitOfWork.Categories.Update(category);
            await _unitOfWork.SaveChangesAsync();

            return Ok(new
            {
                message = "Category updated successfully",
                id = category.Id,
                nameAr = category.NameAr,
                nameEn = category.NameEn,
                iconUrl = category.IconUrl,
                isActive = category.IsActive
            });
        }

        /// <summary>
        /// Delete category (deactivate)
        /// </summary>
        [HttpDelete("categories/{id}")]
        public async Task<IActionResult> DeleteCategory(int id)
        {
            var category = await _unitOfWork.Categories.GetByIdAsync(id);
            if (category == null)
                return NotFound(new { message = "Category not found" });

            // Check if any active offers use this category
            var offers = await _unitOfWork.Offers.GetAllAsync();
            var hasActiveOffers = offers.Any(o => o.CategoryId == id && !o.IsDeleted && o.Status == OfferStatus.Active);

            if (hasActiveOffers)
                return BadRequest(new { message = "Cannot delete category with active offers. Deactivate offers first." });

            category.IsActive = false;
            _unitOfWork.Categories.Update(category);
            await _unitOfWork.SaveChangesAsync();

            return Ok(new { message = "Category deactivated successfully", id });
        }

        #endregion

        #region Hub Participant Management

        /// <summary>
        /// Get all pending hub join requests (for all private hubs)
        /// </summary>
        [HttpGet("hubs/pending-requests")]
        public async Task<IActionResult> GetAllPendingRequests([FromQuery] int page = 1, [FromQuery] int pageSize = 20)
        {
            var allParticipants = await _unitOfWork.HubParticipants.GetAllAsync();
            var pendingParticipants = allParticipants
                .Where(p => p.Status == ParticipantStatus.Pending)
                .OrderByDescending(p => p.CreatedAt)
                .ToList();

            var hubs = await _unitOfWork.Hubs.GetAllAsync();
            var hubsDict = hubs.ToDictionary(h => h.Id);

            var offers = await _unitOfWork.Offers.GetAllAsync();
            var offersDict = offers.ToDictionary(o => o.Id);

            var users = _userManager.Users.ToList();
            var usersDict = users.ToDictionary(u => u.Id);

            var items = pendingParticipants
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(p =>
                {
                    hubsDict.TryGetValue(p.HubId, out var hub);
                    usersDict.TryGetValue(p.UserId, out var user);
                    Domain.Entities.Offer? offer = null;
                    if (hub != null)
                        offersDict.TryGetValue(hub.OfferId, out offer);

                    return new
                    {
                        id = p.Id,
                        userId = p.UserId,
                        userName = user != null ? $"{user.FirstName} {user.LastName}" : "Unknown",
                        userEmail = user?.Email,
                        userAvatar = user != null ? $"{user.FirstName?[0]}{user.LastName?[0]}" : "??",
                        userProfileImageUrl = user?.ProfileImageUrl,
                        hubId = p.HubId,
                        hubCode = hub?.HubCode,
                        hubTitle = hub?.Title,
                        offerId = hub?.OfferId,
                        offerTitle = offer?.Title,
                        requestedAt = p.CreatedAt
                    };
                })
                .ToList();

            return Ok(new
            {
                items,
                totalCount = pendingParticipants.Count,
                page,
                pageSize,
                totalPages = (int)Math.Ceiling(pendingParticipants.Count / (double)pageSize)
            });
        }

        /// <summary>
        /// Approve a pending hub participant (admin override)
        /// </summary>
        [HttpPost("hubs/{hubCode}/participants/{participantUserId}/approve")]
        public async Task<IActionResult> AdminApproveParticipant(string hubCode, int participantUserId)
        {
            try
            {
                var result = await _mediator.Send(new ApproveParticipantCommand
                {
                    HubCode = hubCode,
                    ParticipantUserId = participantUserId,
                    RequestingUserId = 0,  // Admin doesn't need a specific user ID
                    IsAdmin = true
                });

                return Ok(new
                {
                    message = "Participant approved by admin",
                    participant = result
                });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>
        /// Reject a pending hub participant (admin override)
        /// </summary>
        [HttpPost("hubs/{hubCode}/participants/{participantUserId}/reject")]
        public async Task<IActionResult> AdminRejectParticipant(string hubCode, int participantUserId, [FromBody] AdminRejectParticipantRequest? request = null)
        {
            try
            {
                await _mediator.Send(new RejectParticipantCommand
                {
                    HubCode = hubCode,
                    ParticipantUserId = participantUserId,
                    RequestingUserId = 0,  // Admin doesn't need a specific user ID
                    Reason = request?.Reason ?? "Rejected by administrator",
                    IsAdmin = true
                });

                return Ok(new { message = "Participant rejected by admin" });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        /// <summary>
        /// Remove (kick) an active hub participant (admin override)
        /// </summary>
        [HttpPost("hubs/{hubCode}/participants/{participantUserId}/remove")]
        public async Task<IActionResult> AdminRemoveParticipant(string hubCode, int participantUserId, [FromBody] AdminRemoveParticipantRequest? request = null)
        {
            try
            {
                await _mediator.Send(new RemoveParticipantCommand
                {
                    HubCode = hubCode,
                    ParticipantUserId = participantUserId,
                    RequestingUserId = 0,  // Admin doesn't need a specific user ID
                    Reason = request?.Reason ?? "Removed by administrator",
                    IsAdmin = true
                });

                return Ok(new { message = "Participant removed by admin" });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        #endregion
    }

    #region Admin Request DTOs

    public class AdminRejectParticipantRequest
    {
        public string? Reason { get; set; }
    }

    public class AdminRemoveParticipantRequest
    {
        public string? Reason { get; set; }
    }

    #endregion
}
