using MediatR;
using DealHub.Application.Queries.Auth;
using DealHub.Application.Dtos.Responses.Users;
using DealHub.Application.Interfaces.Services;

namespace DealHub.Application.Features.Auth.Handlers
{
    public class GetCurrentUserQueryHandler : IRequestHandler<GetCurrentUserQuery, UserDto>
    {
        private readonly IAuthService _authService;

        public GetCurrentUserQueryHandler(IAuthService authService)
        {
            _authService = authService;
        }

        public async Task<UserDto> Handle(GetCurrentUserQuery request, CancellationToken cancellationToken)
        {
            return await _authService.GetCurrentUserAsync(request.UserId);
        }
    }
}
