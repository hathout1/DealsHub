using System.ComponentModel.DataAnnotations;

namespace DealHub.Application.DTOs.Requests.Admin
{
    public class CreateCategoryRequest
    {
        /// <summary>
        /// Category name in Arabic
        /// </summary>
        [Required]
        [MaxLength(100)]
        public string NameAr { get; set; } = string.Empty;

        /// <summary>
        /// Category name in English
        /// </summary>
        [Required]
        [MaxLength(100)]
        public string NameEn { get; set; } = string.Empty;

        /// <summary>
        /// URL to the category icon
        /// </summary>
        [MaxLength(500)]
        public string? IconUrl { get; set; }

        /// <summary>
        /// Display order (lower numbers appear first)
        /// </summary>
        public int DisplayOrder { get; set; } = 0;

        /// <summary>
        /// Whether the category is active
        /// </summary>
        public bool IsActive { get; set; } = true;
    }
}
