using MediatR;
using DealHub.Application.Commands.Auth;
using DealHub.Application.Dtos.Responses.Auth;
using DealHub.Application.Interfaces.Services;

namespace DealHub.Application.Features.Auth.Handlers
{
    public class RegisterUserCommandHandler : IRequestHandler<RegisterUserCommand, RegisterUserResponse>
    {
        private readonly IAuthService _authService;

        public RegisterUserCommandHandler(IAuthService authService)
        {
            _authService = authService;
        }

        public async Task<RegisterUserResponse> Handle(RegisterUserCommand request, CancellationToken cancellationToken)
        {
            return await _authService.RegisterAsync(request.Email, request.Password, firstName: "", lastName: "");
        }
    }
}
