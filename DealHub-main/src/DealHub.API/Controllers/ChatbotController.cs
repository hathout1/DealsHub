using DealHub.Application.DTOs.Requests.Chatbot;
using DealHub.Application.Services.Chatbot;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace DealHub.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ChatbotController : ControllerBase
    {
        private readonly IChatbotService _chatbotService;
        private readonly ILogger<ChatbotController> _logger;

        public ChatbotController(IChatbotService chatbotService, ILogger<ChatbotController> logger)
        {
            _chatbotService = chatbotService;
            _logger = logger;
        }

        [HttpPost("query")]
        public async Task<IActionResult> Query([FromBody] ChatQueryRequest request)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(request.Message))
                {
                    return BadRequest(new { message = "Message cannot be empty" });
                }

                var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
                if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out var userId))
                {
                    return Unauthorized(new { message = "User not authenticated" });
                }

                var response = await _chatbotService.ProcessQueryAsync(userId, request.Message, request.Language ?? "ar", request.SessionId);
                return Ok(response);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error processing chatbot query");
                return StatusCode(500, new { message = "Error processing query", detail = ex.Message });
            }
        }

        [HttpGet("history")]
        public async Task<IActionResult> GetHistory([FromQuery] string? sessionId = null, [FromQuery] int page = 1, [FromQuery] int pageSize = 10)
        {
            try
            {
                var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
                if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out var userId))
                {
                    return Unauthorized(new { message = "User not authenticated" });
                }

                var history = await _chatbotService.GetConversationHistoryAsync(userId, sessionId, page, pageSize);
                return Ok(history);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error fetching conversation history");
                return StatusCode(500, new { message = "Error fetching history", detail = ex.Message });
            }
        }

        [HttpGet("welcome")]
        [AllowAnonymous]
        public async Task<IActionResult> GetWelcomeMessage([FromQuery] string language = "ar")
        {
            try
            {
                var welcomeMessage = await _chatbotService.GetWelcomeMessageAsync(language);
                return Ok(new { message = welcomeMessage });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error fetching welcome message");
                return StatusCode(500, new { message = "Error fetching welcome message", detail = ex.Message });
            }
        }
    }
}
