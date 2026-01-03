using System.Security.Claims;
using DealHub.Application.Commands.Reports;
using DealHub.Application.Dtos.Requests.Reports;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DealHub.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ReportsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public ReportsController(IMediator mediator)
        {
            _mediator = mediator;
        }

        /// <summary>
        /// Upload screenshot for a report
        /// </summary>
        [HttpPost("screenshot")]
        public async Task<IActionResult> UploadScreenshot(IFormFile screenshot, [FromServices] IWebHostEnvironment environment)
        {
            if (screenshot == null || screenshot.Length == 0)
                return BadRequest(new { message = "No file provided" });

            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdStr, out var userId))
                return Unauthorized(new { message = "Invalid user ID in token" });

            // Validate file
            const long maxFileSize = 10 * 1024 * 1024; // 10MB for screenshots
            if (screenshot.Length > maxFileSize)
                return BadRequest(new { message = "File size exceeds 10MB limit" });

            var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".webp" };
            var extension = Path.GetExtension(screenshot.FileName).ToLowerInvariant();
            if (!allowedExtensions.Contains(extension))
                return BadRequest(new { message = "Invalid file type. Allowed: jpg, jpeg, png, webp" });

            // Create reports uploads directory
            var uploadsFolder = Path.Combine(environment.WebRootPath, "uploads", "reports");
            Directory.CreateDirectory(uploadsFolder);

            // Generate unique filename
            var fileName = $"report_{userId}_{Guid.NewGuid():N}{extension}";
            var filePath = Path.Combine(uploadsFolder, fileName);

            // Save file
            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await screenshot.CopyToAsync(stream);
            }

            var screenshotUrl = $"/uploads/reports/{fileName}";
            return Ok(new { screenshotUrl });
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateReportDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdStr, out var userId))
                return Unauthorized(new { message = "Invalid user ID in token" });

            if (dto.ReportedUserId <= 0)
                return BadRequest(new { message = "ReportedUserId is required" });

            if (string.IsNullOrWhiteSpace(dto.Reason))
                return BadRequest(new { message = "Reason is required" });

            var command = new CreateReportCommand
            {
                ReporterUserId = userId,
                ReportedUserId = dto.ReportedUserId,
                Reason = dto.Reason,
                ScreenshotUrl = dto.ScreenshotUrl,
                HubCode = dto.HubCode,
                MessageId = dto.MessageId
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
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                // Surface a clearer error for debugging instead of silent 500
                return StatusCode(500, new { message = "Failed to submit report", detail = ex.Message });
            }
        }
    }
}
