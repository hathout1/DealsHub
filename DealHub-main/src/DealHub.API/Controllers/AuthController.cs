using DealHub.Application.Interfaces.Services;
using DealHub.Application.Dtos.Requests.Auth;
using DealHub.API.Models.Auth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Google;
using Microsoft.AspNetCore.Identity;
using DealHub.Domain.Entities;
using Microsoft.Extensions.Options;
using DealHub.Application.Options;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Text;
using System;
using System.Collections.Generic;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication.JwtBearer;

namespace DealHub.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly JwtOptions _jwt;

        public AuthController(IAuthService authService,
                              UserManager<ApplicationUser> userManager,
                              IOptions<JwtOptions> jwt)
        {
            _authService = authService;
            _userManager = userManager;
            _jwt = jwt.Value;
        }

        [AllowAnonymous]
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterUserRequest request)
        {
            var result = await _authService.RegisterAsync(
                request.Email,
                request.Password,
                firstName: request.FirstName,
                lastName: request.LastName,
                governorateId: request.GovernorateId,
                cityId: request.CityId);
            if (!result.Success) return BadRequest(result);
            return Ok(result);
        }

        [AllowAnonymous]
        [HttpPost("register-with-photo")]
        [RequestSizeLimit(10 * 1024 * 1024)] // 10 MB max
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> RegisterWithPhoto([FromForm] RegisterWithPhotoForm form)
        {
            // Validate inputs
            if (string.IsNullOrWhiteSpace(form.FirstName) || string.IsNullOrWhiteSpace(form.LastName) || string.IsNullOrWhiteSpace(form.Email) || string.IsNullOrWhiteSpace(form.Password))
                return BadRequest(new { message = "FirstName, LastName, Email, and Password are required" });

            if (form.GovernorateId <= 0 || form.CityId <= 0)
                return BadRequest(new { message = "Valid GovernorateId and CityId are required" });

            // Handle file upload if provided
            string? profilePictureUrl = null;
            var profilePicture = form.ProfilePicture;
            if (profilePicture != null && profilePicture.Length > 0)
            {
                // Validate file
                var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif", ".webp" };
                var fileExtension = Path.GetExtension(profilePicture.FileName).ToLower();

                if (!allowedExtensions.Contains(fileExtension))
                    return BadRequest(new { message = "Only image files are allowed (.jpg, .jpeg, .png, .gif, .webp)" });

                if (profilePicture.Length > 5 * 1024 * 1024) // 5 MB max per file
                    return BadRequest(new { message = "File size cannot exceed 5 MB" });

                // Save file
                var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads", DateTime.Now.Year.ToString(), DateTime.Now.Month.ToString("D2"));
                Directory.CreateDirectory(uploadsFolder);

                var fileName = $"{Guid.NewGuid()}{fileExtension}";
                var filePath = Path.Combine(uploadsFolder, fileName);

                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await profilePicture.CopyToAsync(stream);
                }

                profilePictureUrl = $"/uploads/{DateTime.Now.Year}/{DateTime.Now.Month:D2}/{fileName}";
            }

            // Register user
            var result = await _authService.RegisterAsync(
                form.Email,
                form.Password,
                firstName: form.FirstName,
                lastName: form.LastName,
                governorateId: form.GovernorateId,
                cityId: form.CityId);

            if (!result.Success) return BadRequest(result);

            // Update user with profile picture if uploaded
            if (!string.IsNullOrEmpty(profilePictureUrl))
            {
                var user = await _userManager.FindByIdAsync(result.UserId.ToString());
                if (user != null)
                {
                    user.ProfileImageUrl = profilePictureUrl;
                    await _userManager.UpdateAsync(user);
                }
            }

            return Ok(new { result.Success, result.Message, result.UserId, profilePictureUrl });
        }

        [AllowAnonymous]
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            var result = await _authService.LoginAsync(request.Email, request.Password);
            if (!result.Success) return Unauthorized(result);
            return Ok(result);
        }

        public class RefreshBody { public string RefreshToken { get; set; } }
        [AllowAnonymous]
        [HttpPost("refresh")]
        public async Task<IActionResult> Refresh([FromBody] RefreshBody request)
        {
            var result = await _authService.RefreshTokenAsync(request.RefreshToken);
            if (!result.Success) return Unauthorized(result);
            return Ok(result);
        }

        public class RevokeBody { public string RefreshToken { get; set; } }
        [AllowAnonymous]
        [HttpPost("revoke")]
        public async Task<IActionResult> Revoke([FromBody] RevokeBody request)
        {
            var ok = await _authService.RevokeTokenAsync(request.RefreshToken);
            if (!ok) return NotFound(new { message = "Token not found" });
            return NoContent();
        }

        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
        [HttpGet("me")]
        public async Task<IActionResult> Me()
        {
            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdStr, out var userId))
                return Unauthorized(new { message = "Invalid token" });

            var user = await _userManager.FindByIdAsync(userId.ToString());
            if (user == null)
                return NotFound(new { message = "User not found" });

            var roles = await _userManager.GetRolesAsync(user);
            var role = roles.FirstOrDefault() ?? "User";

            return Ok(new
            {
                id = user.Id,
                email = user.Email,
                firstName = user.FirstName,
                lastName = user.LastName,
                fullName = $"{user.FirstName} {user.LastName}",
                profileImageUrl = user.ProfileImageUrl,
                role = role,
                emailConfirmed = user.EmailConfirmed,
                governorateId = user.GovernorateId,
                cityId = user.CityId,
                phoneNumber = user.PhoneNumber
            });
        }

        /// <summary>
        /// Change password for authenticated user
        /// </summary>
        public class ChangePasswordRequest
        {
            public string CurrentPassword { get; set; }
            public string NewPassword { get; set; }
        }

        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
        [HttpPut("change-password")]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.CurrentPassword) || string.IsNullOrWhiteSpace(request.NewPassword))
                return BadRequest(new { message = "Current password and new password are required" });

            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdStr, out var userId))
                return Unauthorized(new { message = "Invalid token" });

            var result = await _authService.ChangePasswordAsync(userId, request.CurrentPassword, request.NewPassword);
            if (!result)
                return BadRequest(new { message = "Failed to change password. Check your current password." });

            return Ok(new { message = "Password changed successfully" });
        }

        /// <summary>
        /// Assign role to user (Admin only)
        /// </summary>
        public class AssignRoleRequest
        {
            public string Role { get; set; }
        }

        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin")]
        [HttpPut("users/{id}/role")]
        public async Task<IActionResult> AssignRole(int id, [FromBody] AssignRoleRequest request)
        {
            var allowedRoles = new[] { "Admin", "User" };
            if (string.IsNullOrWhiteSpace(request.Role) || !allowedRoles.Contains(request.Role))
                return BadRequest(new { message = "Invalid role. Allowed: Admin, User" });

            var user = await _userManager.FindByIdAsync(id.ToString());
            if (user == null)
                return NotFound(new { message = "User not found" });

            // Remove existing roles
            var currentRoles = await _userManager.GetRolesAsync(user);
            await _userManager.RemoveFromRolesAsync(user, currentRoles);

            // Add new role
            var result = await _userManager.AddToRoleAsync(user, request.Role);
            if (!result.Succeeded)
                return BadRequest(new { message = "Failed to assign role", errors = result.Errors.Select(e => e.Description) });

            return Ok(new { message = $"Role '{request.Role}' assigned to user {user.Email}" });
        }

        /// <summary>
        /// Get all users (Admin only)
        /// </summary>
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin")]
        [HttpGet("users")]
        public async Task<IActionResult> GetAllUsers([FromQuery] int page = 1, [FromQuery] int pageSize = 20)
        {
            var users = _userManager.Users
                .OrderBy(u => u.Id)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToList();

            var result = new List<object>();
            foreach (var user in users)
            {
                var roles = await _userManager.GetRolesAsync(user);
                result.Add(new
                {
                    id = user.Id,
                    email = user.Email,
                    firstName = user.FirstName,
                    lastName = user.LastName,
                    fullName = $"{user.FirstName} {user.LastName}",
                    role = roles.FirstOrDefault() ?? "User",
                    emailConfirmed = user.EmailConfirmed
                });
            }

            var total = _userManager.Users.Count();
            return Ok(new
            {
                items = result,
                total = total,
                page = page,
                pageSize = pageSize,
                totalPages = (int)Math.Ceiling(total / (double)pageSize)
            });
        }

        // ============================================
        // PASSWORD RESET ENDPOINTS (Placeholder for Phase 2)
        // Uncomment when email service is implemented
        // ============================================

        /*
        /// <summary>
        /// Request password reset email
        /// </summary>
        public class ForgotPasswordRequest
        {
            public string Email { get; set; }
        }

        [AllowAnonymous]
        [HttpPost("forgot-password")]
        public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Email))
                return BadRequest(new { message = "Email is required" });

            // Always return success to prevent email enumeration
            await _authService.ForgotPasswordAsync(request.Email);
            return Ok(new { message = "If the email exists, a reset link has been sent" });
        }

        /// <summary>
        /// Reset password using token from email
        /// </summary>
        public class ResetPasswordRequest
        {
            public string Email { get; set; }
            public string Token { get; set; }
            public string NewPassword { get; set; }
        }

        [AllowAnonymous]
        [HttpPost("reset-password")]
        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Email) || 
                string.IsNullOrWhiteSpace(request.Token) || 
                string.IsNullOrWhiteSpace(request.NewPassword))
                return BadRequest(new { message = "Email, token, and new password are required" });

            var result = await _authService.ResetPasswordAsync(request.Email, request.Token, request.NewPassword);
            if (!result)
                return BadRequest(new { message = "Invalid or expired reset token" });

            return Ok(new { message = "Password reset successfully" });
        }
        */

        // Google OAuth endpoints (server-initiated flow)
        [AllowAnonymous]
        [HttpGet("google/login")]
        public IActionResult GoogleLogin()
        {
            var props = new AuthenticationProperties
            {
                RedirectUri = Url.Action(nameof(GoogleCallback))
            };
            return Challenge(props, GoogleDefaults.AuthenticationScheme);
        }

        [AllowAnonymous]
        [HttpGet("google/callback")]
        public async Task<IActionResult> GoogleCallback()
        {
            try
            {
                var authResult = await HttpContext.AuthenticateAsync(IdentityConstants.ExternalScheme);
                if (!authResult.Succeeded || authResult.Principal == null)
                {
                    return Redirect("http://localhost:4200/auth/login?error=authentication_failed");
                }

                var email = authResult.Principal.FindFirstValue(ClaimTypes.Email) ?? authResult.Principal.FindFirstValue("email");
                var given = authResult.Principal.FindFirstValue(ClaimTypes.GivenName) ?? string.Empty;
                var family = authResult.Principal.FindFirstValue(ClaimTypes.Surname) ?? string.Empty;
                var googleId = authResult.Principal.FindFirstValue(ClaimTypes.NameIdentifier);
                var picture = authResult.Principal.FindFirstValue("urn:google:picture")
                              ?? authResult.Principal.FindFirstValue("picture")
                              ?? string.Empty;

                if (string.IsNullOrEmpty(email))
                {
                    return Redirect("http://localhost:4200/auth/login?error=authentication_failed");
                }

                var user = await _userManager.FindByEmailAsync(email);
                if (user == null)
                {
                    user = new ApplicationUser
                    {
                        Email = email,
                        UserName = email,
                        FirstName = given,
                        LastName = family,
                        ProfileImageUrl = picture,
                        PictureUrl = picture,
                        EmailConfirmed = true,
                        IsGoogleAccount = true,
                        GoogleId = googleId,
                        LastLoginAt = DateTime.UtcNow
                    };
                    var created = await _userManager.CreateAsync(user, Guid.NewGuid().ToString("N") + "aA1!");
                    if (!created.Succeeded)
                    {
                        return Redirect("http://localhost:4200/auth/login?error=authentication_failed");
                    }
                }
                else
                {
                    // Update last login timestamp
                    user.LastLoginAt = DateTime.UtcNow;

                    if (string.IsNullOrWhiteSpace(user.ProfileImageUrl))
                    {
                        user.ProfileImageUrl = picture;
                        user.PictureUrl = string.IsNullOrEmpty(user.PictureUrl) ? picture : user.PictureUrl;
                    }

                    await _userManager.UpdateAsync(user);
                }

                var token = GenerateAccessToken(user, out var expiresAt);
                var refresh = Convert.ToBase64String(Guid.NewGuid().ToByteArray());
                await _userManager.SetAuthenticationTokenAsync(user, "DealHub", "RefreshToken", refresh);

                await HttpContext.SignOutAsync(IdentityConstants.ExternalScheme);

                // Redirect to Angular frontend with token
                return Redirect($"http://localhost:4200/auth/callback?token={token}");
            }
            catch (Exception)
            {
                return Redirect("http://localhost:4200/auth/login?error=authentication_failed");
            }
        }

        private string GenerateAccessToken(ApplicationUser user, out DateTime expires)
        {
            var claims = new List<Claim>
            {
                new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
                new Claim(JwtRegisteredClaimNames.Email, user.Email ?? string.Empty),
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Name, user.UserName ?? string.Empty)
            };

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwt.Key));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
            expires = DateTime.UtcNow.AddMinutes(_jwt.AccessTokenMinutes);
            var jwt = new JwtSecurityToken(_jwt.Issuer, _jwt.Audience, claims, expires: expires, signingCredentials: creds);
            return new JwtSecurityTokenHandler().WriteToken(jwt);
        }
    }
}