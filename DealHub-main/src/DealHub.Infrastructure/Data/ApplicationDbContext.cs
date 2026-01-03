using DealHub.Domain.Entities;
using DealHub.Domain.Common;
using DealHub.Infrastructure.Data.Seeders;
using DealHub.Infrastructure.Data.Configurations;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;
using Hub = DealHub.Domain.Entities.DealHub;
using System.Linq.Expressions;

namespace DealHub.Infrastructure.Data
{
    public class ApplicationDbContext : IdentityDbContext<ApplicationUser, IdentityRole<int>, int>
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        // === DbSets ===
        public DbSet<Offer> Offers { get; set; }
        public DbSet<OfferGovernorate> OfferGovernorates { get; set; }
        public DbSet<OfferCity> OfferCities { get; set; }
        public DbSet<Hub> DealHubs { get; set; }
        public DbSet<HubParticipant> HubParticipants { get; set; }
        public DbSet<HubInvitation> HubInvitations { get; set; }
        public DbSet<HubMessage> HubMessages { get; set; }
        public DbSet<Governorate> Governorates { get; set; }
        public DbSet<City> Cities { get; set; }
        public DbSet<Category> Categories { get; set; }
        public DbSet<Notification> Notifications { get; set; }
        public DbSet<UserPreference> UserPreferences { get; set; }
        public DbSet<Subscription> Subscriptions { get; set; }
        public DbSet<AuditLog> AuditLogs { get; set; }
        public DbSet<UserReport> UserReports { get; set; }
        public DbSet<ChatMessage> ChatMessages { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Ignore obsolete Domain.User to consolidate on Identity ApplicationUser
            modelBuilder.Ignore<User>();

            // Apply all entity configurations
            modelBuilder.ApplyConfigurationsFromAssembly(typeof(ApplicationDbContext).Assembly);

            // Manual configurations for complex relationships
            modelBuilder.ApplyConfiguration(new HubInvitationConfiguration());
            modelBuilder.ApplyConfiguration(new HubParticipantConfiguration());

            // Seed data
            GovernorateSeeder.Seed(modelBuilder);
            CitySeeder.Seed(modelBuilder);
            CategorySeeder.Seed(modelBuilder);

            // Global query filters for soft delete (apply to all entities that have IsDeleted property)
            foreach (var entityType in modelBuilder.Model.GetEntityTypes())
            {
                var clrType = entityType.ClrType;
                var isDeletedProp = clrType.GetProperty("IsDeleted");
                if (isDeletedProp != null && isDeletedProp.PropertyType == typeof(bool))
                {
                    var parameter = Expression.Parameter(clrType, "e");
                    var isDeletedProperty = Expression.Call(
                        typeof(EF).GetMethod("Property")!.MakeGenericMethod(typeof(bool)),
                        parameter,
                        Expression.Constant("IsDeleted"));
                    var compareExpression = Expression.Equal(isDeletedProperty, Expression.Constant(false));
                    var lambda = Expression.Lambda(compareExpression, parameter);
                    modelBuilder.Entity(clrType).HasQueryFilter(lambda);
                }
            }
        }

        public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            // Auto-set audit fields
            var entries = ChangeTracker.Entries()
                .Where(e => e.Entity is IAuditableEntity &&
                       (e.State == EntityState.Added || e.State == EntityState.Modified));

            foreach (var entry in entries)
            {
                var entity = (IAuditableEntity)entry.Entity;

                if (entry.State == EntityState.Added)
                {
                    entity.CreatedAt = DateTime.UtcNow;
                }
                else if (entry.State == EntityState.Modified)
                {
                    entity.UpdatedAt = DateTime.UtcNow;
                }
            }

            return base.SaveChangesAsync(cancellationToken);
        }
    }
}
