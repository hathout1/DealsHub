using MediatR;
using DealHub.Application.Commands.Hubs;
using DealHub.Domain.Entities;
using DealHub.Domain.Common;
using HubEntity = DealHub.Domain.Entities.DealHub;

namespace DealHub.Application.Features.Hubs.Handlers
{
    public class InviteUserCommandHandler : IRequestHandler<InviteUserCommand, bool>
    {
        private readonly IGenericRepository<HubEntity> _hubRepository;
        private readonly IGenericRepository<HubParticipant> _participantRepository;
        private readonly IGenericRepository<HubInvitation> _invitationRepository;
        private readonly IUnitOfWork _unitOfWork;

        public InviteUserCommandHandler(
            IGenericRepository<HubEntity> hubRepository,
            IGenericRepository<HubParticipant> participantRepository,
            IGenericRepository<HubInvitation> invitationRepository,
            IUnitOfWork unitOfWork)
        {
            _hubRepository = hubRepository;
            _participantRepository = participantRepository;
            _invitationRepository = invitationRepository;
            _unitOfWork = unitOfWork;
        }

        public async Task<bool> Handle(InviteUserCommand request, CancellationToken cancellationToken)
        {
            var hubs = await _hubRepository.GetAllAsync();
            
            // Try to find hub by code first, then by ID (for flexibility)
            var hub = hubs.FirstOrDefault(h => h.HubCode == request.HubCode);
            if (hub == null && int.TryParse(request.HubCode, out var hubId))
            {
                hub = hubs.FirstOrDefault(h => h.Id == hubId);
            }

            if (hub == null)
                throw new KeyNotFoundException($"Hub with code {request.HubCode} not found");

            // Check if inviting user is a participant by querying repository
            var allParticipants = await _participantRepository.GetAllAsync();
            var hubParticipants = allParticipants.Where(p => p.HubId == hub.Id).ToList();
            
            var invitingParticipant = hubParticipants.FirstOrDefault(p => p.UserId == request.InvitingUserId);
            if (invitingParticipant == null)
                throw new InvalidOperationException("Only hub participants can invite users");

            // Check if invited user is already a participant
            var existingParticipant = hubParticipants.FirstOrDefault(p => p.UserId == request.InvitedUserId);
            if (existingParticipant != null)
                throw new InvalidOperationException("User is already a participant in this hub");

            // Check if invitation already exists by querying repository
            var allInvitations = await _invitationRepository.GetAllAsync();
            var existingInvitation = allInvitations.FirstOrDefault(i => 
                i.HubId == hub.Id &&
                i.InvitedUserId == request.InvitedUserId && 
                i.Status == Domain.Enums.InvitationStatus.Pending);
            if (existingInvitation != null)
                throw new InvalidOperationException("Invitation already sent to this user");

            // Generate unique invitation code
            var invitationCode = GenerateInvitationCode();

            // Create invitation
            var invitation = new HubInvitation
            {
                HubId = hub.Id,
                InvitedUserId = request.InvitedUserId,
                InvitedByUserId = request.InvitingUserId,
                InvitationCode = invitationCode,
                Message = request.InvitationMessage,
                Status = Domain.Enums.InvitationStatus.Pending,
                ExpiresAt = DateTime.UtcNow.AddDays(7)
            };

            await _invitationRepository.AddAsync(invitation);

            // Save changes
            await _unitOfWork.SaveChangesAsync();

            return true;
        }

        private string GenerateInvitationCode()
        {
            const string chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
            var random = new Random();
            return new string(Enumerable.Range(0, 12)
                .Select(_ => chars[random.Next(chars.Length)])
                .ToArray());
        }
    }
}
