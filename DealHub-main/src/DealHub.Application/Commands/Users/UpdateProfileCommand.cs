using MediatR;
using DealHub.Application.Dtos.Responses.Users;

namespace DealHub.Application.Commands.Users
{
    /// <summary>
    /// Command to update user profile information
    /// </summary>
    public class UpdateProfileCommand : IRequest<UserProfileDto>
    {
        public int UserId { get; set; }
        public string? FirstName { get; set; }
        public string? LastName { get; set; }
        public string? PhoneNumber { get; set; }
        public int? GovernorateId { get; set; }
        public int? CityId { get; set; }
        public string? Bio { get; set; }
    }
}
