namespace DealHub.Application.Dtos.Requests.Users
{
    /// <summary>
    /// DTO for updating user profile information
    /// </summary>
    public class UpdateProfileDto
    {
        public string? FirstName { get; set; }
        public string? LastName { get; set; }
        public string? PhoneNumber { get; set; }
        public int? GovernorateId { get; set; }
        public int? CityId { get; set; }
        public string? Bio { get; set; }
    }
}
