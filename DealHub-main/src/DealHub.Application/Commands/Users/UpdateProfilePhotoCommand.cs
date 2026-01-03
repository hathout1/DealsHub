using MediatR;
using DealHub.Application.Dtos.Responses.Users;
using Microsoft.AspNetCore.Http;

namespace DealHub.Application.Commands.Users
{
    /// <summary>
    /// Command to upload/update user profile photo
    /// </summary>
    public class UpdateProfilePhotoCommand : IRequest<ProfilePhotoResult>
    {
        public int UserId { get; set; }
        public IFormFile Photo { get; set; } = null!;
    }

    public class ProfilePhotoResult
    {
        public bool Success { get; set; }
        public string? PhotoUrl { get; set; }
        public string? Message { get; set; }
    }
}
