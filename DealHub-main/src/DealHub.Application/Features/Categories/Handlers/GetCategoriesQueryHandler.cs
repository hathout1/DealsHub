using MediatR;
using DealHub.Application.Queries.Categories;
using DealHub.Application.Dtos.Responses.Categories;
using DealHub.Domain.Common;
using DealHub.Domain.Entities;
using DealHub.Domain.Enums;
using AutoMapper;

namespace DealHub.Application.Features.Categories.Handlers
{
    public class GetCategoriesQueryHandler : IRequestHandler<GetCategoriesQuery, List<CategoryDto>>
    {
        private readonly IGenericRepository<Category> _categoryRepository;
        private readonly IGenericRepository<Offer> _offerRepository;
        private readonly IMapper _mapper;

        public GetCategoriesQueryHandler(
            IGenericRepository<Category> categoryRepository,
            IGenericRepository<Offer> offerRepository,
            IMapper mapper)
        {
            _categoryRepository = categoryRepository;
            _offerRepository = offerRepository;
            _mapper = mapper;
        }

        public async Task<List<CategoryDto>> Handle(GetCategoriesQuery request, CancellationToken cancellationToken)
        {
            var categories = await _categoryRepository
                .GetAllAsync();

            var result = new List<CategoryDto>();

            foreach (var category in categories)
            {
                var offersCount = await _offerRepository
                    .CountAsync(o => o.CategoryId == category.Id
                        && !o.IsDeleted
                        && o.Status == OfferStatus.Active);

                result.Add(new CategoryDto
                {
                    Id = category.Id,
                    Name = category.NameEn,
                    NameAr = category.NameAr,
                    Icon = category.IconUrl,
                    Description = "",
                    OffersCount = offersCount
                });
            }

            return result.OrderBy(c => c.Name).ToList();
        }
    }
}
