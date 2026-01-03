using MediatR;
using DealHub.Application.Dtos.Responses.Categories;

namespace DealHub.Application.Queries.Categories
{
    public class GetCategoriesQuery : IRequest<List<CategoryDto>>
    {
    }
}
