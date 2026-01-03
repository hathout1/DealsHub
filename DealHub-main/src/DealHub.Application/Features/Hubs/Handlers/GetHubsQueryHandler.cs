using MediatR;
using DealHub.Application.Dtos.Common;
using DealHub.Application.Dtos.Responses.Hubs;
using DealHub.Application.Queries.Hubs;
using DealHub.Application.Extensions;
using DealHub.Domain.Entities;
using DealHub.Domain.Common;
using Microsoft.AspNetCore.Identity;
using HubEntity = DealHub.Domain.Entities.DealHub;

namespace DealHub.Application.Features.Hubs.Handlers
{
    public class GetHubsQueryHandler : IRequestHandler<GetHubsQuery, PaginatedResult<HubDto>>
    {
        private readonly IGenericRepository<HubEntity> _hubRepository;
        private readonly IGenericRepository<Offer> _offerRepository;
        private readonly IGenericRepository<Governorate> _governorateRepository;
        private readonly IGenericRepository<City> _cityRepository;
        private readonly IGenericRepository<HubParticipant> _participantRepository;
        private readonly UserManager<ApplicationUser> _userManager;

        public GetHubsQueryHandler(
            IGenericRepository<HubEntity> hubRepository,
            IGenericRepository<Offer> offerRepository,
            IGenericRepository<Governorate> governorateRepository,
            IGenericRepository<City> cityRepository,
            IGenericRepository<HubParticipant> participantRepository,
            UserManager<ApplicationUser> userManager)
        {
            _hubRepository = hubRepository;
            _offerRepository = offerRepository;
            _governorateRepository = governorateRepository;
            _cityRepository = cityRepository;
            _participantRepository = participantRepository;
            _userManager = userManager;
        }

        public async Task<PaginatedResult<HubDto>> Handle(GetHubsQuery request, CancellationToken cancellationToken)
        {
            // Get all non-deleted hubs first
            var allHubs = await _hubRepository.FindAsync(h => !h.IsDeleted);
            var query = allHubs.AsQueryable();

            // Apply search filter
            if (!string.IsNullOrWhiteSpace(request.SearchTerm))
            {
                var term = request.SearchTerm.ToLower();
                query = query.Where(h => 
                    (h.Title ?? "").ToLower().Contains(term) || 
                    (h.HubCode ?? "").ToLower().Contains(term));
            }

            // Apply filters
            if (request.OfferId.HasValue)
                query = query.Where(h => h.OfferId == request.OfferId.Value);

            if (request.GovernorateId.HasValue)
                query = query.Where(h => h.GovernorateId == request.GovernorateId.Value);

            if (request.CityId.HasValue)
                query = query.Where(h => h.CityId == request.CityId.Value);

            if (request.Status.HasValue)
                query = query.Where(h => h.Status == request.Status.Value);

            if (request.IsPrivate.HasValue)
                query = query.Where(h => h.IsPrivate == request.IsPrivate.Value);

            if (request.HasAvailableSpots == true)
                query = query.Where(h => h.CurrentParticipants < h.MaxParticipants);

            if (request.MeetupAfter.HasValue)
                query = query.Where(h => h.MeetupDate >= request.MeetupAfter.Value);

            if (request.MeetupBefore.HasValue)
                query = query.Where(h => h.MeetupDate <= request.MeetupBefore.Value);

            // Sorting
            query = request.SortBy.ToLower() switch
            {
                "participants" => request.SortDirection.ToLower() == "desc"
                    ? query.OrderByDescending(h => h.CurrentParticipants)
                    : query.OrderBy(h => h.CurrentParticipants),
                "meetupdate" => request.SortDirection.ToLower() == "desc"
                    ? query.OrderByDescending(h => h.MeetupDate)
                    : query.OrderBy(h => h.MeetupDate),
                "activity" => request.SortDirection.ToLower() == "desc"
                    ? query.OrderByDescending(h => h.UpdatedAt ?? h.CreatedAt)
                    : query.OrderBy(h => h.UpdatedAt ?? h.CreatedAt),
                _ => request.SortDirection.ToLower() == "desc"
                    ? query.OrderByDescending(h => h.CreatedAt)
                    : query.OrderBy(h => h.CreatedAt)
            };

            var totalCount = query.Count();

            // Pagination
            var hubs = query
                .Skip((request.PageNumber - 1) * request.PageSize)
                .Take(request.PageSize)
                .ToList();

            // Load related data separately (since navigation properties aren't eager loaded)
            var offerIds = hubs.Select(h => h.OfferId).Distinct().ToList();
            var governorateIds = hubs.Select(h => h.GovernorateId).Distinct().ToList();
            var cityIds = hubs.Where(h => h.CityId.HasValue).Select(h => h.CityId!.Value).Distinct().ToList();
            var creatorIds = hubs.Where(h => h.CreatedByUserId.HasValue).Select(h => h.CreatedByUserId!.Value).Distinct().ToList();

            var offersResult = await _offerRepository.FindAsync(o => offerIds.Contains(o.Id));
            var offers = offersResult.ToDictionary(o => o.Id, o => o);

            var governoratesResult = await _governorateRepository.FindAsync(g => governorateIds.Contains(g.Id));
            var governorates = governoratesResult.ToDictionary(g => g.Id, g => g);

            var citiesResult = cityIds.Any() 
                ? await _cityRepository.FindAsync(c => cityIds.Contains(c.Id))
                : Enumerable.Empty<City>();
            var cities = citiesResult.ToDictionary(c => c.Id, c => c);

            // Load creator user data
            var creators = new Dictionary<int, ApplicationUser>();
            foreach (var creatorId in creatorIds)
            {
                var user = await _userManager.FindByIdAsync(creatorId.ToString());
                if (user != null)
                    creators[creatorId] = user;
            }

            // Load participant data to check if current user is a participant
            var hubIds = hubs.Select(h => h.Id).ToList();
            var participantsResult = await _participantRepository.FindAsync(p => 
                hubIds.Contains(p.HubId) && 
                !p.IsDeleted &&
                (p.Status == Domain.Enums.ParticipantStatus.Active || p.IsOwner));
            
            var userParticipations = new HashSet<int>();
            if (request.CurrentUserId.HasValue)
            {
                userParticipations = participantsResult
                    .Where(p => p.UserId == request.CurrentUserId.Value)
                    .Select(p => p.HubId)
                    .ToHashSet();
            }

            var hubDtos = hubs.Select(h => new HubDto
            {
                Id = h.Id,
                HubCode = h.HubCode,
                Title = h.Title,
                OfferId = h.OfferId,
                OfferTitle = offers.TryGetValue(h.OfferId, out var offer) ? offer.Title : "Unknown",
                GovernorateId = h.GovernorateId,
                CityId = h.CityId,
                GovernorateName = governorates.TryGetValue(h.GovernorateId, out var gov) ? gov.NameEn : "Unknown",
                CityName = h.CityId.HasValue && cities.TryGetValue(h.CityId.Value, out var city) ? city.NameEn : "Unknown",
                CurrentParticipants = h.CurrentParticipants,
                MaxParticipants = h.MaxParticipants,
                Status = h.Status,
                IsPrivate = h.IsPrivate,
                MeetupDate = h.MeetupDate,
                CreatedAt = h.CreatedAt,
                CreatedByUserId = h.CreatedByUserId,
                CreatedByName = h.CreatedByUserId.HasValue && creators.TryGetValue(h.CreatedByUserId.Value, out var creator) 
                    ? $"{creator.FirstName} {creator.LastName}".Trim() 
                    : "Unknown",
                IsUserParticipant = userParticipations.Contains(h.Id)
            }).ToList();

            return new PaginatedResult<HubDto>(hubDtos, totalCount, request.PageNumber, request.PageSize);
        }
    }
}
