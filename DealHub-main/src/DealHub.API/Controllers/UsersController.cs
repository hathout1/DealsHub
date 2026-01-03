using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using MediatR;
using DealHub.Application.Queries.Users;
using DealHub.Application.Dtos.Responses.Users;
using DealHub.Application.Dtos.Requests.Users;
using DealHub.Application.Commands.Users;

namespace DealHub.API.Controllers
{
    /// <summary>
    /// User profile management endpoints
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class UsersController : ControllerBase
    {
        private readonly IMediator _mediator;

        public UsersController(IMediator mediator)
        {
            _mediator = mediator;
        }

        /// <summary>
        /// Get basic info about current authenticated user
        /// </summary>
        [HttpGet("me")]
        [ProducesResponseType(typeof(object), 200)]
        public IActionResult Me()
        {
            return Ok(new 
            { 
                id = User.FindFirstValue(ClaimTypes.NameIdentifier), 
                email = User.FindFirstValue(ClaimTypes.Email), 
                name = User.Identity?.Name 
            });
        }

        /// <summary>
        /// Get current user's full profile
        /// </summary>
        [HttpGet("profile")]
        [ProducesResponseType(typeof(UserProfileDto), 200)]
        public async Task<ActionResult<UserProfileDto>> GetProfile()
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var query = new GetUserProfileQuery { UserId = userId };
            var profile = await _mediator.Send(query);
            return Ok(profile);
        }

        /// <summary>
        /// Get any user's public profile by ID
        /// </summary>
        [HttpGet("{id}")]
        [AllowAnonymous]
        [ProducesResponseType(typeof(UserProfileDto), 200)]
        [ProducesResponseType(404)]
        public async Task<ActionResult<UserProfileDto>> GetUserById(int id)
        {
            try
            {
                var query = new GetUserProfileQuery { UserId = id };
                var profile = await _mediator.Send(query);
                return Ok(profile);
            }
            catch (Exception ex) when (ex.Message == "User not found")
            {
                return NotFound(new { message = "User not found" });
            }
        }

        /// <summary>
        /// Update current user's profile
        /// </summary>
        [HttpPut("profile")]
        [ProducesResponseType(typeof(UserProfileDto), 200)]
        [ProducesResponseType(400)]
        public async Task<ActionResult<UserProfileDto>> UpdateProfile([FromBody] UpdateProfileDto dto)
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            
            var command = new UpdateProfileCommand
            {
                UserId = userId,
                FirstName = dto.FirstName,
                LastName = dto.LastName,
                PhoneNumber = dto.PhoneNumber,
                GovernorateId = dto.GovernorateId,
                CityId = dto.CityId,
                Bio = dto.Bio
            };

            try
            {
                var profile = await _mediator.Send(command);
                return Ok(profile);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>
        /// Upload or update profile photo
        /// </summary>
        [HttpPost("profile/photo")]
        [ProducesResponseType(typeof(ProfilePhotoResult), 200)]
        [ProducesResponseType(400)]
        public async Task<ActionResult<ProfilePhotoResult>> UploadProfilePhoto(IFormFile photo)
        {
            if (photo == null || photo.Length == 0)
                return BadRequest(new { message = "No file provided" });

            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            
            var command = new UpdateProfilePhotoCommand
            {
                UserId = userId,
                Photo = photo
            };

            var result = await _mediator.Send(command);
            
            if (!result.Success)
                return BadRequest(new { message = result.Message });
                
            return Ok(result);
        }

        /// <summary>
        /// Delete profile photo
        /// </summary>
        [HttpDelete("profile/photo")]
        [ProducesResponseType(204)]
        [ProducesResponseType(400)]
        public async Task<IActionResult> DeleteProfilePhoto()
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            
            var command = new DeleteProfilePhotoCommand { UserId = userId };
            var success = await _mediator.Send(command);
            
            if (!success)
                return BadRequest(new { message = "Failed to delete profile photo" });
                
            return NoContent();
        }

        /// <summary>
        /// Get user statistics (hubs, offers, savings, etc.)
        /// </summary>
        [HttpGet("{id}/stats")]
        [AllowAnonymous]
        [ProducesResponseType(typeof(UserStatsDto), 200)]
        [ProducesResponseType(404)]
        public async Task<ActionResult<UserStatsDto>> GetUserStats(int id)
        {
            try
            {
                var query = new GetUserStatsQuery { UserId = id };
                var stats = await _mediator.Send(query);
                return Ok(stats);
            }
            catch (Exception ex) when (ex.Message == "User not found")
            {
                return NotFound(new { message = "User not found" });
            }
        }

        /// <summary>
        /// Get current user's statistics
        /// </summary>
        [HttpGet("me/stats")]
        [ProducesResponseType(typeof(UserStatsDto), 200)]
        public async Task<ActionResult<UserStatsDto>> GetMyStats()
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var query = new GetUserStatsQuery { UserId = userId };
            var stats = await _mediator.Send(query);
            return Ok(stats);
        }
    }
}
