using System.ComponentModel.DataAnnotations;

namespace DealHub.Application.Dtos.Requests.Auth
{
    public class RegisterUserRequest
    {
        [Required]
        [StringLength(100)]
        public required string FirstName { get; set; }

        [Required]
        [StringLength(100)]
        public required string LastName { get; set; }

        [Required]
        [EmailAddress]
        public required string Email { get; set; }

        [Required]
        [MinLength(8)]
        [RegularExpression(@"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$",
            ErrorMessage = "Password must contain at least 8 characters, including uppercase, lowercase, number, and special character")]
        public required string Password { get; set; }

        [Required]
        [Range(1, int.MaxValue)]
        public int GovernorateId { get; set; }

        [Required]
        [Range(1, int.MaxValue)]
        public int CityId { get; set; }

        [StringLength(500)]
        public string? PhoneNumber { get; set; }
    }
}
