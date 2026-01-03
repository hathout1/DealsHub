using DealHub.Application.Dtos.Responses.Shared;
using DealHub.Application.Dtos.Responses.Users;

namespace DealHub.Application.Dtos.Responses.Auth
{
    public class LoginResponse : ApiResponse
    {
        public string AccessToken { get; set; }
        public string RefreshToken { get; set; }
        public DateTime ExpiresAt { get; set; }
        public UserDto User { get; set; }
    }
}
