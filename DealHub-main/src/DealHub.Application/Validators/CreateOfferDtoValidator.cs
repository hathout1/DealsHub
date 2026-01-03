using FluentValidation;
using DealHub.Application.Dtos.Requests.Offers;

namespace DealHub.Application.Validators
{
    public class CreateOfferDtoValidator : AbstractValidator<CreateOfferDto>
    {
        public CreateOfferDtoValidator()
        {
            RuleFor(x => x.Title)
                .NotEmpty().WithMessage("Title is required")
                .Length(5, 200).WithMessage("Title must be between 5 and 200 characters");

            RuleFor(x => x.Description)
                .NotEmpty().WithMessage("Description is required")
                .MaximumLength(2000).WithMessage("Description cannot exceed 2000 characters");

            RuleFor(x => x.OriginalPrice)
                .GreaterThan(0).WithMessage("Original price must be greater than 0");

            RuleFor(x => x.DiscountedPrice)
                .GreaterThan(0).WithMessage("Discounted price must be greater than 0")
                .LessThan(x => x.OriginalPrice).WithMessage("Discounted price must be less than original price");

            RuleFor(x => x.CategoryId)
                .GreaterThan(0).WithMessage("Category is required");

            RuleFor(x => x.ValidFrom)
                .NotEmpty().WithMessage("Valid from date is required");

            RuleFor(x => x.ValidUntil)
                .NotEmpty().WithMessage("Valid until date is required")
                .GreaterThan(x => x.ValidFrom).WithMessage("Valid until date must be after valid from date");
        }
    }
}
