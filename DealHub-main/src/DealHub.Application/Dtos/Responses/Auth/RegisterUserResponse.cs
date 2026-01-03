using DealHub.Application.Dtos.Responses.Shared;

namespace DealHub.Application.Dtos.Responses.Auth
{
    public class RegisterUserResponse : ApiResponse
    {
        public int UserId { get; set; }
    }
}
