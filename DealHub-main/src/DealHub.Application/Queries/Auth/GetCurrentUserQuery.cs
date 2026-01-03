using MediatR;
using DealHub.Application.Dtos.Responses.Users;

namespace DealHub.Application.Queries.Auth
{
    public class GetCurrentUserQuery : IRequest<UserDto>
    {
        public int UserId { get; set; }
    }
}
