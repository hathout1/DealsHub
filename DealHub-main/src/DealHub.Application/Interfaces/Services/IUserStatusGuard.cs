using DealHub.Domain.Entities;
using System.Threading.Tasks;

namespace DealHub.Application.Interfaces.Services
{
    public interface IUserStatusGuard
    {
        Task<ApplicationUser> EnsureActiveUser(int userId);
    }
}
