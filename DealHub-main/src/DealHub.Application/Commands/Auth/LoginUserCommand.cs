using MediatR;
using DealHub.Application.Dtos.Responses.Auth;

namespace DealHub.Application.Commands.Auth
{
    public class LoginUserCommand : IRequest<LoginResponse>
    {
        public string Email { get; set; }
        public string Password { get; set; }
    }
}
