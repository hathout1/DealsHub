using MediatR;
using DealHub.Application.Commands.Auth;
using DealHub.Application.Dtos.Responses.Auth;
using DealHub.Application.Dtos.Responses.Users;
using System.Threading.Tasks;
using DealHub.Application.Interfaces.Services;

namespace DealHub.Application.Features.Auth.Handlers
{
    public class LoginUserCommandHandler : IRequestHandler<LoginUserCommand, LoginResponse>
    {
        private readonly IAuthService _authService;

        // TODO: Inject IJwtService for token generation
        // private readonly IJwtService _jwtService;

        public LoginUserCommandHandler(IAuthService authService)
        {
            _authService = authService;
            // _jwtService = jwtService;
        }

        public async Task<LoginResponse> Handle(LoginUserCommand request, CancellationToken cancellationToken)
        {
            return await _authService.LoginAsync(request.Email, request.Password);
        }
    }
}
