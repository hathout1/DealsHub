using MediatR;

namespace DealHub.Application.Queries.Notifications
{
    public class GetUnreadCountQuery : IRequest<int>
    {
        public int UserId { get; set; }
    }
}
