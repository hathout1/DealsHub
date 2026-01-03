using MediatR;
using DealHub.Application.Dtos.Responses.Auth;

namespace DealHub.Application.Commands.Auth
{
    public class RegisterUserCommand : IRequest<RegisterUserResponse>
    {
        public required string Email { get; set; }
        public required string Password { get; set; }
    }
}
