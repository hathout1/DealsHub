namespace DealHub.Application.Dtos.Responses.Users
{
    public class UserProfileDto
    {
        public int Id { get; set; }
        public string Email { get; set; }
        public string FirstName { get; set; }
        public string LastName { get; set; }
        public string FullName { get; set; }
        public string PhoneNumber { get; set; }
        public int? GovernorateId { get; set; }
        public string GovernorateName { get; set; }
        public int? CityId { get; set; }
        public string CityName { get; set; }
        public string ProfilePhotoUrl { get; set; }
        public string Role { get; set; } = "User";
        public bool EmailConfirmed { get; set; }
        public int HubsCount { get; set; }
        public int OffersCount { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
