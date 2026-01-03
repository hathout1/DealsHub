using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MediatR;
using System.Security.Claims;
using DealHub.Application.Commands.Hubs;
using DealHub.Application.Queries.Hubs;
using DealHub.Application.Dtos.Common;
using DealHub.Application.Dtos.Responses.Hubs;
using DealHub.Application.Dtos.Requests.Hubs;
using AutoMapper;
using UpdateHubDto = DealHub.Application.Dtos.Requests.Hubs.UpdateHubDto;

namespace DealHub.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class HubsController : ControllerBase
    {
        private readonly IMediator _mediator;
        private readonly IMapper _mapper;

        public HubsController(IMediator mediator, IMapper mapper)
        {
            _mediator = mediator;
            _mapper = mapper;
        }

        /// <summary>
        /// Get all hubs with optional filtering, sorting, and pagination
        /// </summary>
        [HttpGet]
        [AllowAnonymous]
        public async Task<ActionResult<PaginatedResult<HubDto>>> GetAll([FromQuery] GetHubsQuery query)
        {
            // Add current user ID if authenticated
            if (User.Identity?.IsAuthenticated == true)
            {
                var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
                if (int.TryParse(userIdClaim, out var userId))
                {
                    query.CurrentUserId = userId;
                }
            }
            
            var result = await _mediator.Send(query);
            return Ok(result);
        }

        /// <summary>
        /// Search hubs by title or hub code.
        /// </summary>
        [HttpGet("search")]
        [AllowAnonymous]
        public async Task<ActionResult<PaginatedResult<HubDto>>> SearchHubs(
            [FromQuery] string q,
            [FromQuery] int? offerId = null,
            [FromQuery] int? governorateId = null,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 20)
        {
            if (string.IsNullOrWhiteSpace(q))
                return BadRequest(new { message = "Search query 'q' is required" });

            var query = new GetHubsQuery
            {
                SearchTerm = q,
                OfferId = offerId,
                GovernorateId = governorateId,
                PageNumber = page,
                PageSize = Math.Min(pageSize, 50),
                SortBy = "CreatedAt",
                SortDirection = "desc"
            };

            // Add current user ID if authenticated
            if (User.Identity?.IsAuthenticated == true)
            {
                var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
                if (int.TryParse(userIdClaim, out var userId))
                {
                    query.CurrentUserId = userId;
                }
            }

            var result = await _mediator.Send(query);
            return Ok(result);
        }

        /// <summary>
        /// Get current user's hubs (sidebar)
        /// </summary>
        [HttpGet("my-hubs")]
        public async Task<ActionResult<PagedResult<MyHubDto>>> GetMyHubs([FromQuery] int page = 1, [FromQuery] int pageSize = 20)
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            var query = new GetMyHubsQuery
            {
                UserId = userId,
                Page = page,
                PageSize = pageSize
            };

            var result = await _mediator.Send(query);
            return Ok(result);
        }

        /// <summary>
        /// Get hub details by hub code
        /// </summary>
        [HttpGet("{hubCode}")]
        public async Task<ActionResult<HubDetailsDto>> GetByCode(string hubCode)
        {
            // Get current user ID if authenticated
            int? currentUserId = null;
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (int.TryParse(userIdClaim, out var userId))
            {
                currentUserId = userId;
            }
            
            var result = await _mediator.Send(new GetHubByCodeQuery 
            { 
                HubCode = hubCode,
                CurrentUserId = currentUserId
            });
            return Ok(result);
        }

        /// <summary>
        /// Create a new hub
        /// </summary>
        [HttpPost]
        public async Task<ActionResult<HubDetailsDto>> Create([FromBody] CreateHubDto dto)
        {
            var command = _mapper.Map<CreateHubCommand>(dto);
            
            // Generate unique hub code
            command.HubCode = GenerateHubCode();
            
            // Get creator ID from JWT
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdClaim, out var userId))
                return Unauthorized(new { message = "Invalid user ID in token" });
            
            command.CreatorId = userId;

            var result = await _mediator.Send(command);
            return CreatedAtAction(nameof(GetByCode), new { hubCode = result.HubCode }, result);
        }

        /// <summary>
        /// Update an existing hub (creator only)
        /// </summary>
        [HttpPut("{hubCode}")]
        public async Task<ActionResult<HubDetailsDto>> Update(string hubCode, [FromBody] UpdateHubDto dto)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdClaim, out var userId))
                return Unauthorized(new { message = "Invalid user ID in token" });

            var command = _mapper.Map<UpdateHubCommand>(dto);
            command.HubCode = hubCode;
            command.UserId = userId;

            var result = await _mediator.Send(command);
            return Ok(result);
        }

        /// <summary>
        /// Delete a hub (creator only)
        /// </summary>
        [HttpDelete("{hubCode}")]
        public async Task<IActionResult> Delete(string hubCode)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdClaim, out var userId))
                return Unauthorized(new { message = "Invalid user ID in token" });

            await _mediator.Send(new DeleteHubCommand { HubCode = hubCode, UserId = userId });
            return NoContent();
        }

        /// <summary>
        /// Join a hub
        /// </summary>
        [HttpPost("{hubCode}/join")]
        public async Task<ActionResult<HubDetailsDto>> Join(string hubCode)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdClaim, out var userId))
                return Unauthorized(new { message = "Invalid user ID in token" });

            try
            {
                var result = await _mediator.Send(new JoinHubCommand { HubCode = hubCode, UserId = userId });
                return Ok(result);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new ProblemDetails
                {
                    Title = "Bad Request",
                    Status = 400,
                    Detail = ex.Message
                });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new ProblemDetails
                {
                    Title = "Not Found",
                    Status = 404,
                    Detail = ex.Message
                });
            }
        }

        /// <summary>
        /// Leave a hub
        /// </summary>
        [HttpPost("{hubCode}/leave")]
        public async Task<IActionResult> Leave(string hubCode)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdClaim, out var userId))
                return Unauthorized(new { message = "Invalid user ID in token" });

            await _mediator.Send(new LeaveHubCommand { HubCode = hubCode, UserId = userId });
            return NoContent();
        }

        /// <summary>
        /// Get all participants in a hub
        /// </summary>
        [HttpGet("{hubCode}/participants")]
        public async Task<ActionResult<IEnumerable<HubParticipantDto>>> GetParticipants(string hubCode)
        {
            var result = await _mediator.Send(new GetHubParticipantsQuery { HubCode = hubCode });
            return Ok(result);
        }

        /// <summary>
        /// Invite a user to a hub
        /// </summary>
        [HttpPost("{hubCode}/invite")]
        public async Task<IActionResult> InviteUser(string hubCode, [FromBody] InviteUserDto dto)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdClaim, out var userId))
                return Unauthorized(new { message = "Invalid user ID in token" });

            await _mediator.Send(new InviteUserCommand
            {
                HubCode = hubCode,
                InvitedUserId = dto.InvitedUserId,
                InvitingUserId = userId,
                InvitationMessage = dto.InvitationMessage
            });

            return Ok(new { message = "Invitation sent successfully" });
        }

        #region Participant Management (Hub Owner Only)

        /// <summary>
        /// Get pending participant requests (hub owner only, for private hubs)
        /// </summary>
        [HttpGet("{hubCode}/participants/pending")]
        public async Task<ActionResult<IEnumerable<HubParticipantDto>>> GetPendingParticipants(string hubCode)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdClaim, out var userId))
                return Unauthorized(new { message = "Invalid user ID in token" });

            var result = await _mediator.Send(new GetPendingParticipantsQuery 
            { 
                HubCode = hubCode, 
                RequestingUserId = userId 
            });
            return Ok(result);
        }

        /// <summary>
        /// Approve a pending participant's join request (hub owner only)
        /// </summary>
        [HttpPost("{hubCode}/participants/{participantUserId}/approve")]
        public async Task<ActionResult<HubParticipantDto>> ApproveParticipant(string hubCode, int participantUserId)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdClaim, out var userId))
                return Unauthorized(new { message = "Invalid user ID in token" });

            var result = await _mediator.Send(new ApproveParticipantCommand
            {
                HubCode = hubCode,
                ParticipantUserId = participantUserId,
                RequestingUserId = userId
            });

            return Ok(result);
        }

        /// <summary>
        /// Reject a pending participant's join request (hub owner only)
        /// </summary>
        [HttpPost("{hubCode}/participants/{participantUserId}/reject")]
        public async Task<IActionResult> RejectParticipant(string hubCode, int participantUserId, [FromBody] RejectParticipantDto? dto = null)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdClaim, out var userId))
                return Unauthorized(new { message = "Invalid user ID in token" });

            await _mediator.Send(new RejectParticipantCommand
            {
                HubCode = hubCode,
                ParticipantUserId = participantUserId,
                RequestingUserId = userId,
                Reason = dto?.Reason
            });

            return Ok(new { message = "Participant request rejected" });
        }

        /// <summary>
        /// Remove (kick) an active participant from a hub (hub owner only)
        /// </summary>
        [HttpPost("{hubCode}/participants/{participantUserId}/remove")]
        public async Task<IActionResult> RemoveParticipant(string hubCode, int participantUserId, [FromBody] RemoveParticipantDto? dto = null)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdClaim, out var userId))
                return Unauthorized(new { message = "Invalid user ID in token" });

            await _mediator.Send(new RemoveParticipantCommand
            {
                HubCode = hubCode,
                ParticipantUserId = participantUserId,
                RequestingUserId = userId,
                Reason = dto?.Reason
            });

            return Ok(new { message = "Participant removed from hub" });
        }

        #endregion

        #region Messaging

        /// <summary>
        /// Get messages from a hub (active participants only)
        /// </summary>
        [HttpGet("{hubCode}/messages")]
        public async Task<ActionResult<PagedResult<HubMessageDto>>> GetMessages(
            string hubCode, 
            [FromQuery] int page = 1, 
            [FromQuery] int pageSize = 50,
            [FromQuery] DateTime? before = null)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdClaim, out var userId))
                return Unauthorized(new { message = "Invalid user ID in token" });

            try
            {
                var result = await _mediator.Send(new GetHubMessagesQuery
                {
                    HubCode = hubCode,
                    UserId = userId,
                    Page = page,
                    PageSize = pageSize,
                    Before = before
                });

                return Ok(result);
            }
            catch (UnauthorizedAccessException ex)
            {
                return StatusCode(403, new ProblemDetails
                {
                    Title = "Forbidden",
                    Status = 403,
                    Detail = ex.Message
                });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new ProblemDetails
                {
                    Title = "Not Found",
                    Status = 404,
                    Detail = ex.Message
                });
            }
        }

        /// <summary>
        /// Send a message in a hub (active participants only)
        /// </summary>
        [HttpPost("{hubCode}/messages")]
        public async Task<ActionResult<HubMessageDto>> SendMessage(string hubCode, [FromBody] SendMessageDto dto)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdClaim, out var userId))
                return Unauthorized(new { message = "Invalid user ID in token" });

            try
            {
                var result = await _mediator.Send(new SendMessageCommand
                {
                    HubCode = hubCode,
                    UserId = userId,
                    MessageText = dto.MessageText,
                    MessageType = dto.MessageType,
                    AttachmentUrl = dto.AttachmentUrl
                });

                return CreatedAtAction(nameof(GetMessages), new { hubCode }, result);
            }
            catch (UnauthorizedAccessException ex)
            {
                return StatusCode(403, new ProblemDetails
                {
                    Title = "Forbidden",
                    Status = 403,
                    Detail = ex.Message
                });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new ProblemDetails
                {
                    Title = "Not Found",
                    Status = 404,
                    Detail = ex.Message
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new ProblemDetails
                {
                    Title = "Bad Request",
                    Status = 400,
                    Detail = ex.Message
                });
            }
        }

        /// <summary>
        /// Edit a message (own messages only)
        /// </summary>
        [HttpPut("{hubCode}/messages/{messageId}")]
        public async Task<ActionResult<HubMessageDto>> EditMessage(string hubCode, int messageId, [FromBody] EditMessageDto dto)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdClaim, out var userId))
                return Unauthorized(new { message = "Invalid user ID in token" });

            var result = await _mediator.Send(new EditMessageCommand
            {
                HubCode = hubCode,
                MessageId = messageId,
                UserId = userId,
                NewMessageText = dto.MessageText
            });

            return Ok(result);
        }

        /// <summary>
        /// Delete a message (own messages, or hub owner can delete any)
        /// </summary>
        [HttpDelete("{hubCode}/messages/{messageId}")]
        public async Task<IActionResult> DeleteMessage(string hubCode, int messageId)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdClaim, out var userId))
                return Unauthorized(new { message = "Invalid user ID in token" });

            await _mediator.Send(new DeleteMessageCommand
            {
                HubCode = hubCode,
                MessageId = messageId,
                UserId = userId
            });

            return NoContent();
        }

        #endregion

        /// <summary>
        /// Generate a unique 8-character hub code
        /// </summary>
        private string GenerateHubCode()
        {
            const string chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
            var random = new Random();
            return new string(Enumerable.Range(0, 8)
                .Select(_ => chars[random.Next(chars.Length)])
                .ToArray());
        }
    }
}
