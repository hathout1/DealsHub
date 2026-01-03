using DealHub.Application.Interfaces.Services;
using DealHub.Application.Dtos.Responses.Auth;
using DealHub.Application.Options;
using DealHub.Domain.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using AutoMapper;
using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using DealHub.Application.Dtos.Responses.Users;
using Microsoft.EntityFrameworkCore;

namespace DealHub.Infrastructure.Services
{
    public class AuthService : IAuthService
    {
        private const string RefreshProvider = "DealHub";
        private const string RefreshName = "RefreshToken";

        private readonly UserManager<ApplicationUser> _userManager;
        private readonly SignInManager<ApplicationUser> _signInManager;
        private readonly IMapper _mapper;
        private readonly JwtOptions _jwt;

        public AuthService(UserManager<ApplicationUser> userManager,
                           SignInManager<ApplicationUser> signInManager,
                           IOptions<JwtOptions> jwt,
                           IMapper mapper)
        {
            _userManager = userManager;
            _signInManager = signInManager;
            _jwt = jwt.Value;
            _mapper = mapper;
        }

        public async Task<RegisterUserResponse> RegisterAsync(string email, string password, string firstName, string lastName, int governorateId = 0, int cityId = 0)
        {
            var user = new ApplicationUser
            {
                Email = email,
                UserName = email,
                FirstName = firstName,
                LastName = lastName,
                // Ensure NOT NULL DB column has a value to avoid 500s on insert
                ProfileImageUrl = string.Empty,
                GovernorateId = governorateId > 0 ? governorateId : null,
                CityId = cityId > 0 ? cityId : null,
                EmailConfirmed = false,
                PhoneNumber = string.Empty
            };

            try
            {
                var result = await _userManager.CreateAsync(user, password);
                if (!result.Succeeded)
                {
                    return new RegisterUserResponse { Success = false, Message = string.Join("; ", result.Errors.Select(e => e.Description)) };
                }

                // Assign default "User" role to new users
                await _userManager.AddToRoleAsync(user, "User");

                return new RegisterUserResponse { Success = true, Message = "Registered", UserId = user.Id };
            }
            catch (DbUpdateException dbEx)
            {
                var msg = dbEx.InnerException?.Message ?? dbEx.Message;
                if (!string.IsNullOrEmpty(msg) && (msg.Contains("FOREIGN KEY", StringComparison.OrdinalIgnoreCase) || msg.Contains("FK_", StringComparison.OrdinalIgnoreCase)))
                {
                    return new RegisterUserResponse { Success = false, Message = "Invalid GovernorateId or CityId. Please choose valid IDs from the governorates/cities endpoints." };
                }
                return new RegisterUserResponse { Success = false, Message = "Database error during registration." };
            }
            catch (Exception ex)
            {
                return new RegisterUserResponse { Success = false, Message = $"Registration failed: {ex.Message}" };
            }
        }

        public async Task<LoginResponse> LoginAsync(string email, string password)
        {
            var user = await _userManager.FindByEmailAsync(email) ??
                       await _userManager.FindByNameAsync(email);
            if (user == null)
            {
                return new LoginResponse { Success = false, Message = "Invalid credentials" };
            }

            var valid = await _userManager.CheckPasswordAsync(user, password);
            if (!valid)
            {
                return new LoginResponse { Success = false, Message = "Invalid credentials" };
            }

            // Get user roles for JWT claims
            var roles = await _userManager.GetRolesAsync(user);
            var (access, accessExp) = GenerateAccessToken(user, roles);
            var (refresh, _) = GenerateRefreshToken();
            await _userManager.SetAuthenticationTokenAsync(user, RefreshProvider, RefreshName, refresh);

            var userDto = _mapper.Map<UserDto>(user);
            userDto.Role = roles.FirstOrDefault() ?? "User";

            return new LoginResponse
            {
                Success = true,
                Message = "OK",
                AccessToken = access,
                RefreshToken = refresh,
                ExpiresAt = accessExp,
                User = userDto
            };
        }

        public async Task<RefreshTokenResponse> RefreshTokenAsync(string refreshToken)
        {
            // Find user that owns the refresh token
            foreach (var user in _userManager.Users.ToList())
            {
                var stored = await _userManager.GetAuthenticationTokenAsync(user, RefreshProvider, RefreshName);
                if (!string.IsNullOrEmpty(stored) && string.Equals(stored, refreshToken, StringComparison.Ordinal))
                {
                    var roles = await _userManager.GetRolesAsync(user);
                    var (access, accessExp) = GenerateAccessToken(user, roles);
                    var (newRefresh, _) = GenerateRefreshToken();
                    await _userManager.SetAuthenticationTokenAsync(user, RefreshProvider, RefreshName, newRefresh);
                    return new RefreshTokenResponse { Success = true, Message = "OK", AccessToken = access, RefreshToken = newRefresh, ExpiresAt = accessExp };
                }
            }

            return new RefreshTokenResponse { Success = false, Message = "Invalid refresh token" };
        }

        public async Task<bool> RevokeTokenAsync(string refreshToken)
        {
            foreach (var user in _userManager.Users.ToList())
            {
                var stored = await _userManager.GetAuthenticationTokenAsync(user, RefreshProvider, RefreshName);
                if (!string.IsNullOrEmpty(stored) && string.Equals(stored, refreshToken, StringComparison.Ordinal))
                {
                    await _userManager.RemoveAuthenticationTokenAsync(user, RefreshProvider, RefreshName);
                    return true;
                }
            }
            return false;
        }

        public async Task<UserDto> GetCurrentUserAsync(int userId)
        {
            var user = await _userManager.FindByIdAsync(userId.ToString());
            if (user == null) return null;
            
            var userDto = _mapper.Map<UserDto>(user);
            
            // Fetch role from Identity
            var roles = await _userManager.GetRolesAsync(user);
            userDto.Role = roles.FirstOrDefault() ?? "User";
            
            return userDto;
        }

        public async Task<bool> ConfirmEmailAsync(string email, string token)
        {
            var user = await _userManager.FindByEmailAsync(email);
            if (user == null) return false;
            var result = await _userManager.ConfirmEmailAsync(user, token);
            return result.Succeeded;
        }

        public async Task<bool> ForgotPasswordAsync(string email)
        {
            var user = await _userManager.FindByEmailAsync(email);
            if (user == null) return true; // don't reveal
            var token = await _userManager.GeneratePasswordResetTokenAsync(user);
            // TODO: send token via email provider
            return !string.IsNullOrEmpty(token);
        }

        public async Task<bool> ResetPasswordAsync(string email, string token, string newPassword)
        {
            var user = await _userManager.FindByEmailAsync(email);
            if (user == null) return false;
            var result = await _userManager.ResetPasswordAsync(user, token, newPassword);
            return result.Succeeded;
        }

        public async Task<bool> ChangePasswordAsync(int userId, string currentPassword, string newPassword)
        {
            var user = await _userManager.FindByIdAsync(userId.ToString());
            if (user == null) return false;
            var result = await _userManager.ChangePasswordAsync(user, currentPassword, newPassword);
            return result.Succeeded;
        }

        public async Task<string> GenerateEmailVerificationTokenAsync(int userId)
        {
            var user = await _userManager.FindByIdAsync(userId.ToString());
            if (user == null) return null;
            return await _userManager.GenerateEmailConfirmationTokenAsync(user);
        }

        public async Task<string> GeneratePasswordResetTokenAsync(string email)
        {
            var user = await _userManager.FindByEmailAsync(email);
            if (user == null) return null;
            return await _userManager.GeneratePasswordResetTokenAsync(user);
        }

        private (string token, DateTime expiresAt) GenerateAccessToken(ApplicationUser user, IList<string> roles = null)
        {
            var claims = new List<Claim>
            {
                new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
                new Claim(JwtRegisteredClaimNames.Email, user.Email ?? string.Empty),
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Name, user.UserName ?? string.Empty)
            };

            // Add role claims
            if (roles != null)
            {
                foreach (var role in roles)
                {
                    claims.Add(new Claim(ClaimTypes.Role, role));
                }
            }

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwt.Key));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
            var expires = DateTime.UtcNow.AddMinutes(_jwt.AccessTokenMinutes);

            var token = new JwtSecurityToken(
                issuer: _jwt.Issuer,
                audience: _jwt.Audience,
                claims: claims,
                expires: expires,
                signingCredentials: creds);

            return (new JwtSecurityTokenHandler().WriteToken(token), expires);
        }

        private (string token, DateTime expiresAt) GenerateRefreshToken()
        {
            var bytes = RandomNumberGenerator.GetBytes(64);
            var token = Convert.ToBase64String(bytes);
            var expires = DateTime.UtcNow.AddDays(_jwt.RefreshTokenDays);
            return (token, expires);
        }
    }
}
