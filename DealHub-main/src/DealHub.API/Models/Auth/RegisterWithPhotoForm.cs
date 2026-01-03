using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http;

namespace DealHub.API.Models.Auth
{
    public class RegisterWithPhotoForm
    {
        [Required]
        [StringLength(100)]
        public string FirstName { get; set; } = string.Empty;

        [Required]
        [StringLength(100)]
        public string LastName { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        [MinLength(8)]
        public string Password { get; set; } = string.Empty;

        [Required]
        [Range(1, int.MaxValue)]
        public int GovernorateId { get; set; }

        [Required]
        [Range(1, int.MaxValue)]
        public int CityId { get; set; }

        public IFormFile? ProfilePicture { get; set; }
    }
}
