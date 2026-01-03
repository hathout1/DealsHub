using DealHub.Application.Dtos.Common;
using DealHub.Application.Dtos.Requests.Hubs;
using DealHub.Application.Dtos.Responses.Hubs;
using System.Threading.Tasks;
using System.Collections.Generic;

namespace DealHub.Application.Interfaces.Services
{
    public interface IHubService
    {
        /// <summary>
        /// Creates a new hub for an offer
        /// </summary>
        Task<HubDetailsDto> CreateHubAsync(int userId, CreateHubDto request);

        /// <summary>
        /// Allows user to join an existing hub
        /// </summary>
        Task<bool> JoinHubAsync(int userId, int hubId);

        /// <summary>
        /// Allows user to leave a hub
        /// </summary>
        Task<bool> LeaveHubAsync(int userId, int hubId);

        /// <summary>
        /// Completes a hub (marks as completed)
        /// </summary>
        Task<bool> CompleteHubAsync(int userId, int hubId);

        /// <summary>
        /// Cancels a hub (owner only)
        /// </summary>
        Task<bool> CancelHubAsync(int userId, int hubId);

        /// <summary>
        /// Updates hub details (owner only)
        /// </summary>
        Task<HubDetailsDto> UpdateHubAsync(int userId, int hubId, UpdateHubDto request);

        /// <summary>
        /// Gets detailed hub information
        /// </summary>
        Task<HubDetailsDto> GetHubByIdAsync(int hubId);

        /// <summary>
        /// Gets hubs created by a user
        /// </summary>
        Task<ICollection<HubDto>> GetUserHubsAsync(int userId);

        /// <summary>
        /// Gets public hubs (not private) with filtering
        /// </summary>
        Task<PaginatedResult<HubDto>> GetPublicHubsAsync(HubFilterDto filter);

        /// <summary>
        /// Gets participants for a hub
        /// </summary>
        Task<ICollection<HubParticipantDto>> GetHubParticipantsAsync(int hubId);

        /// <summary>
        /// Kicks a participant from hub (owner only)
        /// </summary>
        Task<bool> RemoveParticipantAsync(int ownerId, int hubId, int participantId);

        /// <summary>
        /// Checks if hub code is valid and available
        /// </summary>
        Task<bool> ValidateHubCodeAsync(string hubCode);
    }
}
