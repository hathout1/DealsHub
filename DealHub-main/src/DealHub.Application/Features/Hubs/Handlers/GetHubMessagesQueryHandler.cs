using MediatR;
using DealHub.Application.Dtos.Responses.Hubs;
using DealHub.Application.Dtos.Common;
using DealHub.Application.Queries.Hubs;
using DealHub.Domain.Entities;
using DealHub.Domain.Common;
using DealHub.Domain.Enums;
using Microsoft.AspNetCore.Identity;
using HubEntity = DealHub.Domain.Entities.DealHub;

namespace DealHub.Application.Features.Hubs.Handlers
{
    public class GetHubMessagesQueryHandler : IRequestHandler<GetHubMessagesQuery, PagedResult<HubMessageDto>>
    {
        private readonly IGenericRepository<HubEntity> _hubRepository;
        private readonly IGenericRepository<HubParticipant> _participantRepository;
        private readonly IGenericRepository<HubMessage> _messageRepository;
        private readonly UserManager<ApplicationUser> _userManager;

        public GetHubMessagesQueryHandler(
            IGenericRepository<HubEntity> hubRepository,
            IGenericRepository<HubParticipant> participantRepository,
            IGenericRepository<HubMessage> messageRepository,
            UserManager<ApplicationUser> userManager)
        {
            _hubRepository = hubRepository;
            _participantRepository = participantRepository;
            _messageRepository = messageRepository;
            _userManager = userManager;
        }

        public async Task<PagedResult<HubMessageDto>> Handle(GetHubMessagesQuery request, CancellationToken cancellationToken)
        {
            var hubs = await _hubRepository.GetAllAsync();
            
            // Support lookup by both HubCode (string) and Id (numeric)
            HubEntity? hub;
            if (int.TryParse(request.HubCode, out var hubId))
            {
                hub = hubs.FirstOrDefault(h => h.Id == hubId) 
                    ?? hubs.FirstOrDefault(h => h.HubCode == request.HubCode);
            }
            else
            {
                hub = hubs.FirstOrDefault(h => h.HubCode == request.HubCode);
            }

            if (hub == null)
                throw new KeyNotFoundException($"Hub with code/id {request.HubCode} not found");

            // Check if user is admin (admins can view all hubs invisibly)
            var user = await _userManager.FindByIdAsync(request.UserId.ToString());
            var isAdmin = user != null && await _userManager.IsInRoleAsync(user, "Admin");

            // Verify user is the owner OR a participant (Active or Pending) OR admin
            var isOwner = hub.CreatedByUserId == request.UserId;
            
            var allParticipants = await _participantRepository.GetAllAsync();
            var participant = allParticipants.FirstOrDefault(p => 
                p.HubId == hub.Id && 
                p.UserId == request.UserId && 
                (p.Status == ParticipantStatus.Active || p.Status == ParticipantStatus.Pending));

            if (!isAdmin && !isOwner && participant == null)
                throw new UnauthorizedAccessException("You do not have permission to view this hub");

            // Get messages from repository directly
            var allMessages = await _messageRepository.GetAllAsync();
            var hubMessages = allMessages.Where(m => m.HubId == hub.Id && !m.IsDeleted);

            // Filter by "before" timestamp for loading older messages
            if (request.Before.HasValue)
            {
                hubMessages = hubMessages.Where(m => m.SentAt < request.Before.Value);
            }

            // Count total messages in this filtered set
            var totalCount = hubMessages.Count();

            // Order by sent time DESCENDING to get the most recent first
            // Then take the requested page and reverse to get chronological order
            var messagesList = hubMessages
                .OrderByDescending(m => m.SentAt)
                .Skip((request.Page - 1) * request.PageSize)
                .Take(request.PageSize)
                .OrderBy(m => m.SentAt)  // Re-order chronologically within the page
                .ToList();

            // Get unique user IDs and load users
            var userIds = messagesList.Select(m => m.UserId).Distinct().ToList();
            var users = new Dictionary<int, ApplicationUser>();
            foreach (var userId in userIds)
            {
                var msgUser = await _userManager.FindByIdAsync(userId.ToString());
                if (msgUser != null)
                    users[userId] = msgUser;
            }

            var messages = messagesList
                .Select(m => {
                    users.TryGetValue(m.UserId, out var sender);
                    return new HubMessageDto
                    {
                        Id = m.Id,
                        UserId = m.UserId,
                        UserName = sender != null ? $"{sender.FirstName} {sender.LastName}" : "Unknown",
                        ProfileImageUrl = sender?.ProfileImageUrl,
                        Content = m.MessageText,
                        AttachmentUrl = m.AttachmentUrl,
                        SentAt = DateTime.SpecifyKind(m.SentAt, DateTimeKind.Utc),
                        EditedAt = m.EditedAt.HasValue ? DateTime.SpecifyKind(m.EditedAt.Value, DateTimeKind.Utc) : null,
                        Type = m.MessageType,
                        IsOwnMessage = m.UserId == request.UserId
                    };
                })
                .ToList();

            return new PagedResult<HubMessageDto>
            {
                Items = messages,
                TotalCount = totalCount,
                Page = request.Page,
                PageSize = request.PageSize,
                TotalPages = (int)Math.Ceiling(totalCount / (double)request.PageSize)
            };
        }
    }
}
