using MediatR;
using DealHub.Application.Commands.Categories;
using DealHub.Application.Dtos.Responses.Categories;
using DealHub.Domain.Common;
using DealHub.Domain.Entities;

namespace DealHub.Application.Features.Categories.Handlers
{
    public class CreateCategoryCommandHandler : IRequestHandler<CreateCategoryCommand, CategoryDto>
    {
        private readonly IGenericRepository<Category> _categoryRepository;
        private readonly IUnitOfWork _unitOfWork;

        public CreateCategoryCommandHandler(
            IGenericRepository<Category> categoryRepository,
            IUnitOfWork unitOfWork)
        {
            _categoryRepository = categoryRepository;
            _unitOfWork = unitOfWork;
        }

        public async Task<CategoryDto> Handle(CreateCategoryCommand request, CancellationToken cancellationToken)
        {
            var category = new Category
            {
                NameEn = request.NameEn,
                NameAr = request.NameAr,
                IconUrl = request.IconUrl ?? string.Empty,
                IsActive = request.IsActive,
                CreatedAt = DateTime.UtcNow
            };

            await _categoryRepository.AddAsync(category);
            await _unitOfWork.SaveChangesAsync();

            return new CategoryDto
            {
                Id = category.Id,
                Name = category.NameEn,
                NameAr = category.NameAr,
                Icon = category.IconUrl,
                Description = string.Empty,
                OffersCount = 0
            };
        }
    }

    public class UpdateCategoryCommandHandler : IRequestHandler<UpdateCategoryCommand, CategoryDto>
    {
        private readonly IGenericRepository<Category> _categoryRepository;
        private readonly IGenericRepository<Offer> _offerRepository;
        private readonly IUnitOfWork _unitOfWork;

        public UpdateCategoryCommandHandler(
            IGenericRepository<Category> categoryRepository,
            IGenericRepository<Offer> offerRepository,
            IUnitOfWork unitOfWork)
        {
            _categoryRepository = categoryRepository;
            _offerRepository = offerRepository;
            _unitOfWork = unitOfWork;
        }

        public async Task<CategoryDto> Handle(UpdateCategoryCommand request, CancellationToken cancellationToken)
        {
            var category = await _categoryRepository.GetByIdAsync(request.CategoryId);
            if (category == null)
            {
                throw new KeyNotFoundException($"Category with ID {request.CategoryId} not found");
            }

            category.NameEn = request.NameEn;
            category.NameAr = request.NameAr;
            category.IconUrl = request.IconUrl ?? string.Empty;
            category.IsActive = request.IsActive;
            category.UpdatedAt = DateTime.UtcNow;

            _categoryRepository.Update(category);
            await _unitOfWork.SaveChangesAsync();

            // Get offers count
            var offersCount = await _offerRepository.CountAsync(o => o.CategoryId == category.Id && !o.IsDeleted);

            return new CategoryDto
            {
                Id = category.Id,
                Name = category.NameEn,
                NameAr = category.NameAr,
                Icon = category.IconUrl,
                Description = string.Empty,
                OffersCount = offersCount
            };
        }
    }

    public class DeleteCategoryCommandHandler : IRequestHandler<DeleteCategoryCommand, bool>
    {
        private readonly IGenericRepository<Category> _categoryRepository;
        private readonly IGenericRepository<Offer> _offerRepository;
        private readonly IUnitOfWork _unitOfWork;

        public DeleteCategoryCommandHandler(
            IGenericRepository<Category> categoryRepository,
            IGenericRepository<Offer> offerRepository,
            IUnitOfWork unitOfWork)
        {
            _categoryRepository = categoryRepository;
            _offerRepository = offerRepository;
            _unitOfWork = unitOfWork;
        }

        public async Task<bool> Handle(DeleteCategoryCommand request, CancellationToken cancellationToken)
        {
            var category = await _categoryRepository.GetByIdAsync(request.CategoryId);
            if (category == null)
            {
                throw new KeyNotFoundException($"Category with ID {request.CategoryId} not found");
            }

            // Check if category has active offers
            var hasActiveOffers = await _offerRepository.ExistsAsync(o => 
                o.CategoryId == category.Id && 
                !o.IsDeleted && 
                o.Status == Domain.Enums.OfferStatus.Active);

            if (hasActiveOffers)
            {
                throw new InvalidOperationException("Cannot delete category with active offers. Deactivate or reassign offers first.");
            }

            // Soft delete - just mark as inactive
            category.IsActive = false;
            category.UpdatedAt = DateTime.UtcNow;
            
            _categoryRepository.Update(category);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }
    }
}
