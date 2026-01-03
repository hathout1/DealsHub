using System.ComponentModel.DataAnnotations;

namespace DealHub.Application.DTOs.Requests.Categories
{
    public class UpdateCategoryDto
    {
        [Required]
        [StringLength(100)]
        public string NameEn { get; set; } = string.Empty;

        [Required]
        [StringLength(100)]
        public string NameAr { get; set; } = string.Empty;

        [StringLength(500)]
        public string? IconUrl { get; set; }

        public bool IsActive { get; set; } = true;
    }
}
