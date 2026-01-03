using System.ComponentModel.DataAnnotations;

namespace DealHub.Application.DTOs.Requests.Admin
{
    public class UpdateCategoryRequest
    {
        /// <summary>
        /// Category name in Arabic
        /// </summary>
        [MaxLength(100)]
        public string? NameAr { get; set; }

        /// <summary>
        /// Category name in English
        /// </summary>
        [MaxLength(100)]
        public string? NameEn { get; set; }

        /// <summary>
        /// URL to the category icon
        /// </summary>
        [MaxLength(500)]
        public string? IconUrl { get; set; }

        /// <summary>
        /// Display order (lower numbers appear first)
        /// </summary>
        public int? DisplayOrder { get; set; }

        /// <summary>
        /// Whether the category is active
        /// </summary>
        public bool? IsActive { get; set; }
    }
}
