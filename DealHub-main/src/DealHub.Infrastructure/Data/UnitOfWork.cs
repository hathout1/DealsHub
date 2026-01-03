using DealHub.Domain.Common;
using DealHub.Domain.Entities;
using Microsoft.EntityFrameworkCore.Storage;
using System;
using System.Threading.Tasks;
using Hub = DealHub.Domain.Entities.DealHub;

namespace DealHub.Infrastructure.Data
{
    public class UnitOfWork : IUnitOfWork
    {
        private readonly ApplicationDbContext _context;
        private IDbContextTransaction _transaction;

        // Repository instances
        private IGenericRepository<Offer> _offers;
        private IGenericRepository<Governorate> _governorates;
        private IGenericRepository<City> _cities;
        private IGenericRepository<Category> _categories;
        private IGenericRepository<Hub> _hubs;
        private IGenericRepository<HubParticipant> _hubParticipants;
        private IGenericRepository<HubInvitation> _hubInvitations;
        private IGenericRepository<HubMessage> _hubMessages;
        private IGenericRepository<Notification> _notifications;
        private IGenericRepository<UserPreference> _userPreferences;
        private IGenericRepository<Subscription> _subscriptions;
        private IGenericRepository<AuditLog> _auditLogs;
        private IGenericRepository<UserReport> _userReports;
        private IGenericRepository<ChatMessage> _chatMessages;

        public UnitOfWork(ApplicationDbContext context)
        {
            _context = context;
        }

        // Repository properties with lazy loading
        public IGenericRepository<Offer> Offers => _offers ??= new GenericRepository<Offer>(_context);
        public IGenericRepository<Governorate> Governorates => _governorates ??= new GenericRepository<Governorate>(_context);
        public IGenericRepository<City> Cities => _cities ??= new GenericRepository<City>(_context);
        public IGenericRepository<Category> Categories => _categories ??= new GenericRepository<Category>(_context);
        public IGenericRepository<Hub> Hubs => _hubs ??= new GenericRepository<Hub>(_context);
        public IGenericRepository<HubParticipant> HubParticipants => _hubParticipants ??= new GenericRepository<HubParticipant>(_context);
        public IGenericRepository<HubInvitation> HubInvitations => _hubInvitations ??= new GenericRepository<HubInvitation>(_context);
        public IGenericRepository<HubMessage> HubMessages => _hubMessages ??= new GenericRepository<HubMessage>(_context);
        public IGenericRepository<Notification> Notifications => _notifications ??= new GenericRepository<Notification>(_context);
        public IGenericRepository<UserPreference> UserPreferences => _userPreferences ??= new GenericRepository<UserPreference>(_context);
        public IGenericRepository<Subscription> Subscriptions => _subscriptions ??= new GenericRepository<Subscription>(_context);
        public IGenericRepository<AuditLog> AuditLogs => _auditLogs ??= new GenericRepository<AuditLog>(_context);
        public IGenericRepository<UserReport> UserReports => _userReports ??= new GenericRepository<UserReport>(_context);
        public IGenericRepository<ChatMessage> ChatMessages => _chatMessages ??= new GenericRepository<ChatMessage>(_context);

        public async Task<int> SaveChangesAsync()
        {
            return await _context.SaveChangesAsync();
        }

        public async Task BeginTransactionAsync()
        {
            _transaction = await _context.Database.BeginTransactionAsync();
        }

        public async Task CommitTransactionAsync()
        {
            if (_transaction != null)
            {
                await _transaction.CommitAsync();
                await _transaction.DisposeAsync();
                _transaction = null;
            }
        }

        public async Task RollbackTransactionAsync()
        {
            if (_transaction != null)
            {
                await _transaction.RollbackAsync();
                await _transaction.DisposeAsync();
                _transaction = null;
            }
        }

        public void Dispose()
        {
            _context.Dispose();
            if (_transaction != null)
            {
                _transaction.Dispose();
                _transaction = null;
            }
            GC.SuppressFinalize(this);
        }
    }
}
