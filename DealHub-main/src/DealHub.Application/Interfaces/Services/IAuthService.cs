using DealHub.Application.Dtos.Responses.Auth;
using DealHub.Application.Dtos.Responses.Users;
using System.Threading.Tasks;

namespace DealHub.Application.Interfaces.Services
{
    public interface IAuthService
    {
        /// <summary>
        /// Authenticates user with email and password, returns JWT token if successful
        /// </summary>
        Task<LoginResponse> LoginAsync(string email, string password);

        /// <summary>
        /// Registers a new user account
        /// </summary>
        Task<RegisterUserResponse> RegisterAsync(string email, string password, string firstName, string lastName, int governorateId = 0, int cityId = 0);

        /// <summary>
        /// Refreshes JWT token using refresh token
        /// </summary>
        Task<RefreshTokenResponse> RefreshTokenAsync(string refreshToken);

        /// <summary>
        /// Revokes refresh token (logout)
        /// </summary>
        Task<bool> RevokeTokenAsync(string refreshToken);

        /// <summary>
        /// Gets current authenticated user information
        /// </summary>
        Task<UserDto> GetCurrentUserAsync(int userId);

        /// <summary>
        /// Confirms email verification
        /// </summary>
        Task<bool> ConfirmEmailAsync(string email, string token);

        /// <summary>
        /// Initiates password reset process
        /// </summary>
        Task<bool> ForgotPasswordAsync(string email);

        /// <summary>
        /// Resets password using reset token
        /// </summary>
        Task<bool> ResetPasswordAsync(string email, string token, string newPassword);

        /// <summary>
        /// Changes current user's password
        /// </summary>
        Task<bool> ChangePasswordAsync(int userId, string currentPassword, string newPassword);

        /// <summary>
        /// Generates email verification token
        /// </summary>
        Task<string> GenerateEmailVerificationTokenAsync(int userId);

        /// <summary>
        /// Generates password reset token
        /// </summary>
        Task<string> GeneratePasswordResetTokenAsync(string email);
    }
}
