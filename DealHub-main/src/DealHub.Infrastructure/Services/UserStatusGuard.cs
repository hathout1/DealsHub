using DealHub.Application.Interfaces.Services;
using DealHub.Domain.Entities;
using DealHub.Domain.Enums;
using Microsoft.AspNetCore.Identity;

namespace DealHub.Infrastructure.Services
{
    public class UserStatusGuard : IUserStatusGuard
    {
        private readonly UserManager<ApplicationUser> _userManager;

        public UserStatusGuard(UserManager<ApplicationUser> userManager)
        {
            _userManager = userManager;
        }

        public async Task<ApplicationUser> EnsureActiveUser(int userId)
        {
            var user = await _userManager.FindByIdAsync(userId.ToString());
            if (user == null)
                throw new KeyNotFoundException("User not found");

            if (user.Status == UserStatus.Suspended)
            {
                var reason = string.IsNullOrWhiteSpace(user.SuspensionReason)
                    ? "Account is suspended."
                    : $"Account suspended: {user.SuspensionReason}";
                throw new InvalidOperationException(reason);
            }

            if (user.Status == UserStatus.Deleted)
                throw new InvalidOperationException("Account is deleted");

            if (user.Status == UserStatus.Inactive)
                throw new InvalidOperationException("Account is inactive");

            return user;
        }
    }
}
