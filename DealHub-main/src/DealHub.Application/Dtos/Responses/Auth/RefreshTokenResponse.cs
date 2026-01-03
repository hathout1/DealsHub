using DealHub.Application.Dtos.Responses.Shared;

namespace DealHub.Application.Dtos.Responses.Auth
{
    public class RefreshTokenResponse : ApiResponse
    {
        public string AccessToken { get; set; }
        public string RefreshToken { get; set; }
        public DateTime ExpiresAt { get; set; }
    }
}
