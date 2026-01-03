using MediatR;

namespace DealHub.Application.Queries.Users
{
    /// <summary>
    /// Query to get user statistics
    /// </summary>
    public class GetUserStatsQuery : IRequest<UserStatsDto>
    {
        public int UserId { get; set; }
    }

    public class UserStatsDto
    {
        public int UserId { get; set; }
        public int HubsCreated { get; set; }
        public int HubsJoined { get; set; }
        public int ActiveHubs { get; set; }
        public int CompletedHubs { get; set; }
        public int OffersCreated { get; set; }
        public int ActiveOffers { get; set; }
        public decimal TotalSavings { get; set; }
        public int TotalParticipants { get; set; } // People in user's hubs
        public DateTime MemberSince { get; set; }
    }
}
