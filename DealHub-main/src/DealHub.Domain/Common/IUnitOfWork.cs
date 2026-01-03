using System;
using System.Threading.Tasks;
using DealHub.Domain.Entities;
using Hub = DealHub.Domain.Entities.DealHub;

namespace DealHub.Domain.Common
{
    public interface IUnitOfWork : IDisposable
    {
        // Repository properties for each entity
        IGenericRepository<Offer> Offers { get; }
        IGenericRepository<Governorate> Governorates { get; }
        IGenericRepository<City> Cities { get; }
        IGenericRepository<Category> Categories { get; }
        IGenericRepository<Hub> Hubs { get; }
        IGenericRepository<HubParticipant> HubParticipants { get; }
        IGenericRepository<HubInvitation> HubInvitations { get; }
        IGenericRepository<HubMessage> HubMessages { get; }
        IGenericRepository<Notification> Notifications { get; }
        IGenericRepository<UserPreference> UserPreferences { get; }
        IGenericRepository<Subscription> Subscriptions { get; }
        IGenericRepository<AuditLog> AuditLogs { get; }
        IGenericRepository<UserReport> UserReports { get; }
        IGenericRepository<ChatMessage> ChatMessages { get; }

        // Transaction methods
        Task<int> SaveChangesAsync();
        Task BeginTransactionAsync();
        Task CommitTransactionAsync();
        Task RollbackTransactionAsync();
    }
}
