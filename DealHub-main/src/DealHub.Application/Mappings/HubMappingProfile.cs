using AutoMapper;
using DealHub.Application.Commands.Hubs;
using DealHub.Application.Dtos.Requests.Hubs;

namespace DealHub.Application.Mappings
{
    public class HubMappingProfile : Profile
    {
        public HubMappingProfile()
        {
            CreateMap<CreateHubDto, CreateHubCommand>()
                .ForMember(dest => dest.HubCode, opt => opt.Ignore()) // Will be generated in controller
                .ForMember(dest => dest.CreatorId, opt => opt.Ignore()); // Will be set from controller

            CreateMap<UpdateHubDto, UpdateHubCommand>()
                .ForMember(dest => dest.HubCode, opt => opt.Ignore()) // Will be set from controller
                .ForMember(dest => dest.UserId, opt => opt.Ignore()); // Will be set from controller
        }
    }
}
