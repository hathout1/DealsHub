namespace DealHub.Application.DTOs.Responses.Admin
{
    public class AdminDashboardDto
    {
        // User Stats
        public int TotalUsers { get; set; }
        public int ActiveUsers { get; set; }
        public int SuspendedUsers { get; set; }
        public int NewUsersToday { get; set; }
        public int NewUsersThisWeek { get; set; }
        public int NewUsersThisMonth { get; set; }

        // Offer Stats
        public int TotalOffers { get; set; }
        public int ActiveOffers { get; set; }
        public int DraftOffers { get; set; }
        public int ExpiredOffers { get; set; }

        // Hub Stats
        public int TotalHubs { get; set; }
        public int ActiveHubs { get; set; }
        public int CompletedHubs { get; set; }
        public int CancelledHubs { get; set; }

        // Category Stats
        public int TotalCategories { get; set; }
        public int ActiveCategories { get; set; }
    }
}
