using MediatR;

namespace DealHub.Application.Commands.Users
{
    /// <summary>
    /// Command to delete user profile photo
    /// </summary>
    public class DeleteProfilePhotoCommand : IRequest<bool>
    {
        public int UserId { get; set; }
    }
}
