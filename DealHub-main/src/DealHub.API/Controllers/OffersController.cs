using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MediatR;
using DealHub.Application.Dtos.Common;
using DealHub.Application.Dtos.Responses.Offers;
using DealHub.Application.Dtos.Requests.Offers;
using DealHub.Application.Queries.Offers;
using DealHub.Application.Commands.Offers;
using System.Security.Claims;
using AutoMapper;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using DealHub.API.Models.Offers;

namespace DealHub.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class OffersController : ControllerBase
    {
        private readonly IMediator _mediator;
        private readonly IMapper _mapper;
        private readonly IWebHostEnvironment _env;
        public OffersController(IMediator mediator, IMapper mapper, IWebHostEnvironment env) { _mediator = mediator; _mapper = mapper; _env = env; }

        [HttpGet]
        [AllowAnonymous]
        public async Task<ActionResult<PaginatedResult<OfferDto>>> GetAll([FromQuery] OfferFilterDto filter)
        {
            var result = await _mediator.Send(new GetOffersQuery(filter));
            return Ok(result);
        }

        [HttpGet("featured")]
        [AllowAnonymous]
        public async Task<ActionResult<OfferDetailDto>> GetFeaturedOffer()
        {
            var query = new GetFeaturedOfferQuery();
            var offer = await _mediator.Send(query);

            if (offer == null)
                return NotFound(new { message = "No featured offer available" });

            return Ok(offer);
        }

        /// <summary>
        /// Get trending offers ranked by active hub count.
        /// Supports filtering by governorate, city, and category for the Feed page.
        /// </summary>
        [HttpGet("trending")]
        [AllowAnonymous]
        public async Task<ActionResult<List<TrendingOfferDto>>> GetTrendingOffers(
            [FromQuery] int limit = 10,
            [FromQuery] int? governorateId = null,
            [FromQuery] int? cityId = null,
            [FromQuery] int? categoryId = null)
        {
            var query = new GetTrendingOffersQuery 
            { 
                Limit = limit,
                GovernorateId = governorateId,
                CityId = cityId,
                CategoryId = categoryId
            };
            var offers = await _mediator.Send(query);
            return Ok(offers);
        }

        /// <summary>
        /// Full-text search for offers.
        /// Searches in title, description, and merchant name.
        /// </summary>
        [HttpGet("search")]
        [AllowAnonymous]
        public async Task<ActionResult<PaginatedResult<OfferDto>>> SearchOffers(
            [FromQuery] string q,
            [FromQuery] int? categoryId = null,
            [FromQuery] int? governorateId = null,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 20)
        {
            if (string.IsNullOrWhiteSpace(q))
                return BadRequest(new { message = "Search query 'q' is required" });

            var filter = new OfferFilterDto
            {
                SearchTerm = q,
                CategoryId = categoryId,
                GovernorateId = governorateId,
                PageNumber = page,
                PageSize = Math.Min(pageSize, 50),
                IsActive = true,
                SortBy = "CreatedAt",
                SortDirection = "desc"
            };

            var result = await _mediator.Send(new GetOffersQuery(filter));
            return Ok(result);
        }

        [HttpPost]
        public async Task<ActionResult<OfferDetailsDto>> Create([FromBody] CreateOfferDto dto)
        {
            var command = _mapper.Map<CreateOfferCommand>(dto);
            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (int.TryParse(userIdStr, out var uid))
            {
                command.UserId = uid;
            }
            var result = await _mediator.Send(command);
            return Ok(result);
        }

        [HttpPost("form-data")]
        [RequestSizeLimit(20 * 1024 * 1024)]
        public async Task<ActionResult<OfferDetailsDto>> CreateWithFiles([FromForm] CreateOfferFormDto form)
        {
            try
            {
                var allowed = new HashSet<string>(StringComparer.OrdinalIgnoreCase) { ".jpg", ".jpeg", ".png", ".gif", ".webp" };
                const long maxFileSize = 5 * 1024 * 1024; // 5 MB per file

                var webRoot = _env.WebRootPath;
                if (string.IsNullOrWhiteSpace(webRoot))
                {
                    webRoot = Path.Combine(_env.ContentRootPath, "wwwroot");
                }

                var now = DateTime.UtcNow;
                var relDir = Path.Combine("uploads", now.ToString("yyyy"), now.ToString("MM"));
                var saveDir = Path.Combine(webRoot, relDir);
                Directory.CreateDirectory(saveDir);

                var urls = new List<string>();
                if (form.Files != null)
                {
                    foreach (var file in form.Files)
                    {
                        if (file == null || file.Length == 0) continue;
                        if (file.Length > maxFileSize)
                            return BadRequest(new { message = "File too large", limitBytes = maxFileSize });

                        var ext = Path.GetExtension(file.FileName);
                        if (string.IsNullOrEmpty(ext) || !allowed.Contains(ext))
                            return BadRequest(new { message = "Invalid file type", allowed });

                        var name = $"{Guid.NewGuid():N}{ext}";
                        var fullPath = Path.Combine(saveDir, name);
                        await using (var stream = System.IO.File.Create(fullPath))
                        {
                            await file.CopyToAsync(stream);
                        }

                        var urlPath = "/" + Path.Combine(relDir, name).Replace("\\", "/");
                        var baseUrl = $"{Request.Scheme}://{Request.Host}";
                        urls.Add($"{baseUrl}{urlPath}");
                    }
                }

                var command = new CreateOfferCommand
                {
                    Title = form.Title,
                    Description = form.Description,
                    OriginalPrice = form.OriginalPrice,
                    DiscountedPrice = form.DiscountedPrice,
                    ImageUrls = urls.ToArray(),
                    CategoryId = form.CategoryId,
                    MerchantName = form.MerchantName,
                    MerchantContactInfo = form.MerchantContactInfo,
                    TermsAndConditions = form.TermsAndConditions,
                    ValidFrom = form.ValidFrom,
                    ValidUntil = form.ValidUntil,
                    GovernorateIds = form.GovernorateIds,
                    CityIds = form.CityIds
                };

                var userIdStr2 = User.FindFirstValue(ClaimTypes.NameIdentifier);
                if (int.TryParse(userIdStr2, out var uid2))
                {
                    command.UserId = uid2;
                }

                var result = await _mediator.Send(command);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while creating the offer", error = ex.Message });
            }
        }

        /// <summary>
        /// Get current user's offers (all statuses)
        /// </summary>
        [HttpGet("my-offers")]
        public async Task<ActionResult<PaginatedResult<OfferDto>>> GetMyOffers(
            [FromQuery] int pageNumber = 1,
            [FromQuery] int pageSize = 10,
            [FromQuery] string? status = null,
            [FromQuery] string sortBy = "CreatedAt",
            [FromQuery] string sortDirection = "desc")
        {
            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdStr, out var userId))
                return Unauthorized(new { message = "Invalid user ID in token" });

            var query = new GetMyOffersQuery
            {
                UserId = userId,
                PageNumber = pageNumber,
                PageSize = pageSize,
                Status = status,
                SortBy = sortBy,
                SortDirection = sortDirection
            };

            var result = await _mediator.Send(query);
            return Ok(result);
        }

        /// <summary>
        /// Get offer by ID
        /// </summary>
        [HttpGet("{id:int}")]
        [AllowAnonymous]
        public async Task<ActionResult<OfferDetailsDto>> GetById(int id)
        {
            var query = new GetOfferByIdQuery { OfferId = id };
            var result = await _mediator.Send(query);
            
            if (result == null)
                return NotFound(new { message = $"Offer with ID {id} not found" });
                
            return Ok(result);
        }

        /// <summary>
        /// Update own offer (resets to PendingApproval if content changes)
        /// </summary>
        [HttpPut("{id:int}")]
        public async Task<ActionResult<OfferDetailsDto>> Update(int id, [FromBody] UpdateOfferDto dto)
        {
            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdStr, out var userId))
                return Unauthorized(new { message = "Invalid user ID in token" });

            var command = _mapper.Map<UpdateOfferCommand>(dto);
            command.OfferId = id;
            command.UpdatedByUserId = userId;

            try
            {
                var result = await _mediator.Send(command);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (UnauthorizedAccessException ex)
            {
                return Forbid(ex.Message);
            }
        }

        [HttpPut("{id:int}/form-data")]
        [RequestSizeLimit(20 * 1024 * 1024)]
        public async Task<ActionResult<OfferDetailsDto>> UpdateWithFiles(int id, [FromForm] UpdateOfferFormDto form)
        {
            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdStr, out var userId))
                return Unauthorized(new { message = "Invalid user ID in token" });

            var allowed = new HashSet<string>(StringComparer.OrdinalIgnoreCase) { ".jpg", ".jpeg", ".png", ".gif", ".webp" };
            const long maxFileSize = 5 * 1024 * 1024; // 5 MB per file

            var webRoot = _env.WebRootPath;
            if (string.IsNullOrWhiteSpace(webRoot))
            {
                webRoot = Path.Combine(_env.ContentRootPath, "wwwroot");
            }

            var now = DateTime.UtcNow;
            var relDir = Path.Combine("uploads", now.ToString("yyyy"), now.ToString("MM"));
            var saveDir = Path.Combine(webRoot, relDir);
            Directory.CreateDirectory(saveDir);

            var urls = new List<string>();
            if (form.ExistingImageUrls != null && form.ExistingImageUrls.Length > 0)
            {
                urls.AddRange(form.ExistingImageUrls.Where(u => !string.IsNullOrWhiteSpace(u)));
            }

            if (form.Files != null)
            {
                foreach (var file in form.Files)
                {
                    if (file == null || file.Length == 0) continue;
                    if (file.Length > maxFileSize)
                        return BadRequest(new { message = "File too large", limitBytes = maxFileSize });

                    var ext = Path.GetExtension(file.FileName);
                    if (string.IsNullOrEmpty(ext) || !allowed.Contains(ext))
                        return BadRequest(new { message = "Invalid file type", allowed });

                    var name = $"{Guid.NewGuid():N}{ext}";
                    var fullPath = Path.Combine(saveDir, name);
                    await using (var stream = System.IO.File.Create(fullPath))
                    {
                        await file.CopyToAsync(stream);
                    }

                    var urlPath = "/" + Path.Combine(relDir, name).Replace("\\", "/");
                    var baseUrl = $"{Request.Scheme}://{Request.Host}";
                    urls.Add($"{baseUrl}{urlPath}");
                }
            }

            var command = new UpdateOfferCommand
            {
                OfferId = id,
                Title = form.Title,
                Description = form.Description,
                OriginalPrice = form.OriginalPrice,
                DiscountedPrice = form.DiscountedPrice,
                ImageUrls = urls.ToArray(),
                CategoryId = form.CategoryId,
                MerchantName = form.MerchantName,
                MerchantContactInfo = form.MerchantContactInfo,
                TermsAndConditions = form.TermsAndConditions,
                ValidFrom = form.ValidFrom,
                ValidUntil = form.ValidUntil,
                UpdatedByUserId = userId,
                GovernorateIds = form.GovernorateIds
            };

            try
            {
                var result = await _mediator.Send(command);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (UnauthorizedAccessException ex)
            {
                return Forbid(ex.Message);
            }
        }

        /// <summary>
        /// Delete own offer (soft delete). Cannot delete if active hubs exist.
        /// </summary>
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdStr, out var userId))
                return Unauthorized(new { message = "Invalid user ID in token" });

            var command = new DeleteOfferCommand
            {
                OfferId = id,
                UserId = userId
            };

            try
            {
                await _mediator.Send(command);
                return NoContent();
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (UnauthorizedAccessException ex)
            {
                return Forbid(ex.Message);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}
