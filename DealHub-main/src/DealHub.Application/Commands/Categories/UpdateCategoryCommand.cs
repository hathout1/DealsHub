using MediatR;
using DealHub.Application.Dtos.Responses.Categories;

namespace DealHub.Application.Commands.Categories
{
    public class UpdateCategoryCommand : IRequest<CategoryDto>
    {
        public int CategoryId { get; set; }
        public string NameEn { get; set; } = string.Empty;
        public string NameAr { get; set; } = string.Empty;
        public string? IconUrl { get; set; }
        public bool IsActive { get; set; } = true;
    }
}
