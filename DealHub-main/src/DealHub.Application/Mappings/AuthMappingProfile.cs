using AutoMapper;
using DealHub.Application.Dtos.Requests.Auth;
using DealHub.Application.Commands.Auth;
using DealHub.Application.Dtos.Responses.Users;
using DealHub.Domain.Entities;

namespace DealHub.Application.Mappings
{
    public class AuthMappingProfile : Profile
    {
        public AuthMappingProfile()
        {
            CreateMap<RegisterUserRequest, RegisterUserCommand>();
            CreateMap<LoginRequest, LoginUserCommand>();
            CreateMap<User, UserDto>().ForMember(d => d.FullName, opt => opt.MapFrom(s => $"{s.FirstName} {s.LastName}"));
            CreateMap<ApplicationUser, UserDto>().ForMember(d => d.FullName, opt => opt.MapFrom(s => $"{s.FirstName} {s.LastName}"));
            CreateMap<ApplicationUser, UserProfileDto>().ForMember(d => d.FullName, opt => opt.MapFrom(s => $"{s.FirstName} {s.LastName}"));
        }
    }
}