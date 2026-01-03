using MediatR;
using DealHub.Application.Commands.Hubs;
using DealHub.Application.Dtos.Responses.Hubs;
using DealHub.Domain.Entities;
using DealHub.Domain.Common;
using HubEntity = DealHub.Domain.Entities.DealHub;

namespace DealHub.Application.Features.Hubs.Handlers
{
    public class UpdateHubCommandHandler : IRequestHandler<UpdateHubCommand, HubDetailsDto>
    {
        private readonly IGenericRepository<HubEntity> _hubRepository;
        private readonly IGenericRepository<HubParticipant> _participantRepository;
        private readonly IGenericRepository<HubMessage> _messageRepository;
        private readonly IUnitOfWork _unitOfWork;

        public UpdateHubCommandHandler(
            IGenericRepository<HubEntity> hubRepository,
            IGenericRepository<HubParticipant> participantRepository,
            IGenericRepository<HubMessage> messageRepository,
            IUnitOfWork unitOfWork)
        {
            _hubRepository = hubRepository;
            _participantRepository = participantRepository;
            _messageRepository = messageRepository;
            _unitOfWork = unitOfWork;
        }

        public async Task<HubDetailsDto> Handle(UpdateHubCommand request, CancellationToken cancellationToken)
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

            // Only creator can update
            if (hub.CreatedByUserId != request.UserId)
                throw new UnauthorizedAccessException("Only hub creator can update");

            // Update fields
            hub.Title = request.Title ?? hub.Title;
            hub.MaxParticipants = request.MaxParticipants > 0 ? request.MaxParticipants : hub.MaxParticipants;
            hub.MeetupLocation = request.MeetupLocation ?? hub.MeetupLocation;
            hub.MeetupDate = request.MeetupDate ?? hub.MeetupDate;
            hub.Notes = request.Notes ?? hub.Notes;

            _hubRepository.Update(hub);

            // Save changes
            await _unitOfWork.SaveChangesAsync();

            // Get participants and messages from repositories
            var allParticipants = await _participantRepository.GetAllAsync();
            var hubParticipants = allParticipants.Where(p => p.HubId == hub.Id).ToList();

            var allMessages = await _messageRepository.GetAllAsync();
            var messageCount = allMessages.Count(m => m.HubId == hub.Id);

            return MapToDetailsDto(hub, hubParticipants, messageCount);
        }

        private HubDetailsDto MapToDetailsDto(HubEntity hub, List<HubParticipant> participants, int messageCount)
        {
            return new HubDetailsDto
            {
                Id = hub.Id,
                HubCode = hub.HubCode,
                Title = hub.Title,
                OfferId = hub.OfferId,
                OfferTitle = hub.Offer?.Title ?? "Unknown",
                GovernorateId = hub.GovernorateId,
                CityId = hub.CityId,
                GovernorateName = hub.Governorate?.NameEn ?? "Unknown",
                CityName = hub.City?.NameEn ?? "Unknown",
                CurrentParticipants = hub.CurrentParticipants,
                MaxParticipants = hub.MaxParticipants,
                Status = hub.Status,
                MeetupDate = hub.MeetupDate,
                MeetupLocation = hub.MeetupLocation,
                Notes = hub.Notes,
                IsPrivate = hub.IsPrivate,
                CreatedAt = hub.CreatedAt,
                CreatedByName = hub.CreatedBy != null ? $"{hub.CreatedBy.FirstName} {hub.CreatedBy.LastName}" : "Unknown",
                Participants = participants.Select(p => new HubParticipantDto
                {
                    UserId = p.UserId,
                    UserName = p.User != null ? $"{p.User.FirstName} {p.User.LastName}" : "Unknown",
                    IsOwner = p.IsOwner,
                    JoinedAt = p.CreatedAt
                }).ToArray(),
                MessageCount = messageCount
            };
        }
    }
}
