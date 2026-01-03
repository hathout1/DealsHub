using System.Threading.Tasks;
using System.Collections.Generic;
using DealHub.Application.Dtos.Responses.Invitations;
using DealHub.Application.Dtos.Requests.Invitations;

namespace DealHub.Application.Interfaces.Services
{
    public interface IInvitationService
    {
        /// <summary>
        /// Sends invitation to join a hub
        /// </summary>
        Task<InvitationDto> SendInvitationAsync(int senderId, int hubId, SendInvitationDto request);

        /// <summary>
        /// Accepts a hub invitation
        /// </summary>
        Task<bool> AcceptInvitationAsync(int recipientId, string invitationCode);

        /// <summary>
        /// Declines a hub invitation
        /// </summary>
        Task<bool> DeclineInvitationAsync(int recipientId, string invitationCode);

        /// <summary>
        /// Cancels an invitation (sender only)
        /// </summary>
        Task<bool> CancelInvitationAsync(int senderId, string invitationCode);

        /// <summary>
        /// Gets invitations sent by a user
        /// </summary>
        Task<ICollection<InvitationDto>> GetSentInvitationsAsync(int userId);

        /// <summary>
        /// Gets invitations received by a user
        /// </summary>
        Task<ICollection<InvitationDto>> GetReceivedInvitationsAsync(int userId);

        /// <summary>
        /// Gets pending invitations for a hub (owner only)
        /// </summary>
        Task<ICollection<InvitationDto>> GetHubInvitationsAsync(int userId, int hubId);

        /// <summary>
        /// Validates invitation code
        /// </summary>
        Task<bool> ValidateInvitationCodeAsync(int userId, string invitationCode);
    }
}
