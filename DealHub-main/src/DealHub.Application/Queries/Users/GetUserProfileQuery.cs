using MediatR;
using DealHub.Application.Dtos.Responses.Users;

namespace DealHub.Application.Queries.Users
{
    public class GetUserProfileQuery : IRequest<UserProfileDto>
    {
        public int UserId { get; set; }
    }
}
