using AutoMapper;
using DealHub.Application.Commands.Offers;
using DealHub.Application.Dtos.Requests.Offers;
using DealHub.Application.Dtos.Responses.Offers;
using DealHub.Application.Dtos.Responses.Hubs;
using DealHub.Domain.Entities;

namespace DealHub.Application.Mappings
{
    public class OfferMappingProfile : Profile
    {
        public OfferMappingProfile()
        {
            // DTOs to Commands
            CreateMap<CreateOfferDto, CreateOfferCommand>();
            CreateMap<UpdateOfferDto, UpdateOfferCommand>();

            // Entities to DTOs
            CreateMap<Offer, OfferDto>()
                .ForMember(d => d.CreatedByName,
                          opt => opt.MapFrom(s => $"{s.CreatedBy.FirstName} {s.CreatedBy.LastName}"))
                .ForMember(d => d.CategoryName,
                          opt => opt.MapFrom(s => s.Category.NameEn))
                .ForMember(d => d.Status,
                          opt => opt.MapFrom(s => s.Status.ToString()));

            CreateMap<Offer, OfferDetailsDto>()
                .ForMember(d => d.CreatedByName,
                          opt => opt.MapFrom(s => $"{s.CreatedBy.FirstName} {s.CreatedBy.LastName}"))
                .ForMember(d => d.UpdatedByUserId,
                          opt => opt.MapFrom(s => s.UpdatedByUserId))
                .ForMember(d => d.CategoryName,
                          opt => opt.MapFrom(s => s.Category.NameEn))
                .ForMember(d => d.Status,
                          opt => opt.MapFrom(s => s.Status.ToString()));
        }
    }
}
