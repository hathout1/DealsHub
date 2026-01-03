using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace DealHub.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "AspNetRoles",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: true),
                    NormalizedName = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: true),
                    ConcurrencyStamp = table.Column<string>(type: "nvarchar(max)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AspNetRoles", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Categories",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    NameAr = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    NameEn = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    IconUrl = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    IsActive = table.Column<bool>(type: "bit", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CreatedByUserId = table.Column<int>(type: "int", nullable: true),
                    UpdatedByUserId = table.Column<int>(type: "int", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DeletedByUserId = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Categories", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Governorates",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    NameAr = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    NameEn = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Code = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CreatedByUserId = table.Column<int>(type: "int", nullable: true),
                    UpdatedByUserId = table.Column<int>(type: "int", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DeletedByUserId = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Governorates", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "UserReports",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ReporterUserId = table.Column<int>(type: "int", nullable: false),
                    ReportedUserId = table.Column<int>(type: "int", nullable: false),
                    Reason = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    ScreenshotUrl = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    HubCode = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    MessageId = table.Column<int>(type: "int", nullable: true),
                    Status = table.Column<int>(type: "int", nullable: false),
                    AdminNotes = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    ResolvedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    ResolvedByAdminId = table.Column<int>(type: "int", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CreatedByUserId = table.Column<int>(type: "int", nullable: true),
                    UpdatedByUserId = table.Column<int>(type: "int", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DeletedByUserId = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_UserReports", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "AspNetRoleClaims",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    RoleId = table.Column<int>(type: "int", nullable: false),
                    ClaimType = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    ClaimValue = table.Column<string>(type: "nvarchar(max)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AspNetRoleClaims", x => x.Id);
                    table.ForeignKey(
                        name: "FK_AspNetRoleClaims_AspNetRoles_RoleId",
                        column: x => x.RoleId,
                        principalTable: "AspNetRoles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Cities",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    NameAr = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    NameEn = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    GovernorateId = table.Column<int>(type: "int", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CreatedByUserId = table.Column<int>(type: "int", nullable: true),
                    UpdatedByUserId = table.Column<int>(type: "int", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DeletedByUserId = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Cities", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Cities_Governorates_GovernorateId",
                        column: x => x.GovernorateId,
                        principalTable: "Governorates",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "AspNetUsers",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    FirstName = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    LastName = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    ProfileImageUrl = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    Gender = table.Column<int>(type: "int", nullable: false),
                    PreferredClothingSize = table.Column<int>(type: "int", nullable: true),
                    GovernorateId = table.Column<int>(type: "int", nullable: true),
                    CityId = table.Column<int>(type: "int", nullable: true),
                    Status = table.Column<int>(type: "int", nullable: false),
                    SubscriptionTier = table.Column<int>(type: "int", nullable: false),
                    SubscriptionExpiresAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    SuspensionReason = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    SuspendedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    GoogleId = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    PictureUrl = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    IsGoogleAccount = table.Column<bool>(type: "bit", nullable: false),
                    LastLoginAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    LastOfferCreatedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    LastHubCreatedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    UserName = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: true),
                    NormalizedUserName = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: true),
                    Email = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: true),
                    NormalizedEmail = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: true),
                    EmailConfirmed = table.Column<bool>(type: "bit", nullable: false),
                    PasswordHash = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    SecurityStamp = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    ConcurrencyStamp = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    PhoneNumber = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    PhoneNumberConfirmed = table.Column<bool>(type: "bit", nullable: false),
                    TwoFactorEnabled = table.Column<bool>(type: "bit", nullable: false),
                    LockoutEnd = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: true),
                    LockoutEnabled = table.Column<bool>(type: "bit", nullable: false),
                    AccessFailedCount = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AspNetUsers", x => x.Id);
                    table.ForeignKey(
                        name: "FK_AspNetUsers_Cities_CityId",
                        column: x => x.CityId,
                        principalTable: "Cities",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_AspNetUsers_Governorates_GovernorateId",
                        column: x => x.GovernorateId,
                        principalTable: "Governorates",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "AspNetUserClaims",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    UserId = table.Column<int>(type: "int", nullable: false),
                    ClaimType = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    ClaimValue = table.Column<string>(type: "nvarchar(max)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AspNetUserClaims", x => x.Id);
                    table.ForeignKey(
                        name: "FK_AspNetUserClaims_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "AspNetUserLogins",
                columns: table => new
                {
                    LoginProvider = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    ProviderKey = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    ProviderDisplayName = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    UserId = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AspNetUserLogins", x => new { x.LoginProvider, x.ProviderKey });
                    table.ForeignKey(
                        name: "FK_AspNetUserLogins_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "AspNetUserRoles",
                columns: table => new
                {
                    UserId = table.Column<int>(type: "int", nullable: false),
                    RoleId = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AspNetUserRoles", x => new { x.UserId, x.RoleId });
                    table.ForeignKey(
                        name: "FK_AspNetUserRoles_AspNetRoles_RoleId",
                        column: x => x.RoleId,
                        principalTable: "AspNetRoles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_AspNetUserRoles_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "AspNetUserTokens",
                columns: table => new
                {
                    UserId = table.Column<int>(type: "int", nullable: false),
                    LoginProvider = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    Value = table.Column<string>(type: "nvarchar(max)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AspNetUserTokens", x => new { x.UserId, x.LoginProvider, x.Name });
                    table.ForeignKey(
                        name: "FK_AspNetUserTokens_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "AuditLogs",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    UserId = table.Column<int>(type: "int", nullable: true),
                    Action = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    EntityType = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    EntityId = table.Column<int>(type: "int", nullable: true),
                    Changes = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    IpAddress = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    UserAgent = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Timestamp = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CreatedByUserId = table.Column<int>(type: "int", nullable: true),
                    UpdatedByUserId = table.Column<int>(type: "int", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DeletedByUserId = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AuditLogs", x => x.Id);
                    table.ForeignKey(
                        name: "FK_AuditLogs_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "Notifications",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    UserId = table.Column<int>(type: "int", nullable: false),
                    Title = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Message = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Type = table.Column<int>(type: "int", nullable: false),
                    RelatedEntityType = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    RelatedEntityId = table.Column<int>(type: "int", nullable: true),
                    ActionUrl = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    IsRead = table.Column<bool>(type: "bit", nullable: false),
                    ReadAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CreatedByUserId = table.Column<int>(type: "int", nullable: true),
                    UpdatedByUserId = table.Column<int>(type: "int", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DeletedByUserId = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Notifications", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Notifications_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Offers",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Title = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: false),
                    OriginalPrice = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    DiscountedPrice = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    DiscountPercentage = table.Column<int>(type: "int", nullable: false),
                    ImageUrls = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CategoryId = table.Column<int>(type: "int", nullable: false),
                    MerchantName = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    MerchantContactInfo = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    TermsAndConditions = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    ValidFrom = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ValidUntil = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Status = table.Column<int>(type: "int", nullable: false),
                    RowVersion = table.Column<byte[]>(type: "rowversion", rowVersion: true, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CreatedByUserId = table.Column<int>(type: "int", nullable: true),
                    UpdatedByUserId = table.Column<int>(type: "int", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DeletedByUserId = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Offers", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Offers_AspNetUsers_CreatedByUserId",
                        column: x => x.CreatedByUserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Offers_Categories_CategoryId",
                        column: x => x.CategoryId,
                        principalTable: "Categories",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "Subscriptions",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    UserId = table.Column<int>(type: "int", nullable: false),
                    Tier = table.Column<int>(type: "int", nullable: false),
                    Amount = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    Currency = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    PaymentStatus = table.Column<int>(type: "int", nullable: false),
                    PaymentTransactionId = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    PaymentMethod = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    StartDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ExpiryDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    IsActive = table.Column<bool>(type: "bit", nullable: false),
                    AutoRenew = table.Column<bool>(type: "bit", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CancelledAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CreatedByUserId = table.Column<int>(type: "int", nullable: true),
                    UpdatedByUserId = table.Column<int>(type: "int", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DeletedByUserId = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Subscriptions", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Subscriptions_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "UserPreferences",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    UserId = table.Column<int>(type: "int", nullable: false),
                    EmailNotifications = table.Column<bool>(type: "bit", nullable: false),
                    PushNotifications = table.Column<bool>(type: "bit", nullable: false),
                    SmsNotifications = table.Column<bool>(type: "bit", nullable: false),
                    AutoJoinRecommendedHubs = table.Column<bool>(type: "bit", nullable: false),
                    PreferredMaxDistance = table.Column<int>(type: "int", nullable: true),
                    ShowProfileToOthers = table.Column<bool>(type: "bit", nullable: false),
                    ShowPhoneNumber = table.Column<bool>(type: "bit", nullable: false),
                    AllowDirectMessages = table.Column<bool>(type: "bit", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CreatedByUserId = table.Column<int>(type: "int", nullable: true),
                    UpdatedByUserId = table.Column<int>(type: "int", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DeletedByUserId = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_UserPreferences", x => x.Id);
                    table.ForeignKey(
                        name: "FK_UserPreferences_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "DealHubs",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    OfferId = table.Column<int>(type: "int", nullable: false),
                    HubCode = table.Column<string>(type: "nvarchar(8)", maxLength: 8, nullable: false),
                    Title = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    GovernorateId = table.Column<int>(type: "int", nullable: false),
                    CityId = table.Column<int>(type: "int", nullable: true),
                    MaxParticipants = table.Column<int>(type: "int", nullable: false, defaultValue: 50),
                    CurrentParticipants = table.Column<int>(type: "int", nullable: false),
                    Status = table.Column<int>(type: "int", nullable: false),
                    IsPrivate = table.Column<bool>(type: "bit", nullable: false),
                    MeetupLocation = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    MeetupDate = table.Column<DateTime>(type: "datetime2", nullable: true),
                    Notes = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    CompletedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CancelledAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    RowVersion = table.Column<byte[]>(type: "rowversion", rowVersion: true, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CreatedByUserId = table.Column<int>(type: "int", nullable: true),
                    UpdatedByUserId = table.Column<int>(type: "int", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DeletedByUserId = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_DealHubs", x => x.Id);
                    table.ForeignKey(
                        name: "FK_DealHubs_AspNetUsers_CreatedByUserId",
                        column: x => x.CreatedByUserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_DealHubs_Cities_CityId",
                        column: x => x.CityId,
                        principalTable: "Cities",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_DealHubs_Governorates_GovernorateId",
                        column: x => x.GovernorateId,
                        principalTable: "Governorates",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_DealHubs_Offers_OfferId",
                        column: x => x.OfferId,
                        principalTable: "Offers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "OfferCities",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    OfferId = table.Column<int>(type: "int", nullable: false),
                    CityId = table.Column<int>(type: "int", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CreatedByUserId = table.Column<int>(type: "int", nullable: true),
                    UpdatedByUserId = table.Column<int>(type: "int", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DeletedByUserId = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_OfferCities", x => x.Id);
                    table.ForeignKey(
                        name: "FK_OfferCities_Cities_CityId",
                        column: x => x.CityId,
                        principalTable: "Cities",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_OfferCities_Offers_OfferId",
                        column: x => x.OfferId,
                        principalTable: "Offers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "OfferGovernorates",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    OfferId = table.Column<int>(type: "int", nullable: false),
                    GovernorateId = table.Column<int>(type: "int", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CreatedByUserId = table.Column<int>(type: "int", nullable: true),
                    UpdatedByUserId = table.Column<int>(type: "int", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DeletedByUserId = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_OfferGovernorates", x => x.Id);
                    table.ForeignKey(
                        name: "FK_OfferGovernorates_Governorates_GovernorateId",
                        column: x => x.GovernorateId,
                        principalTable: "Governorates",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_OfferGovernorates_Offers_OfferId",
                        column: x => x.OfferId,
                        principalTable: "Offers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "HubInvitations",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    HubId = table.Column<int>(type: "int", nullable: false),
                    InvitedByUserId = table.Column<int>(type: "int", nullable: false),
                    InvitedUserId = table.Column<int>(type: "int", nullable: false),
                    InvitationCode = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Message = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    Status = table.Column<int>(type: "int", nullable: false),
                    ExpiresAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    RespondedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CreatedByUserId = table.Column<int>(type: "int", nullable: true),
                    UpdatedByUserId = table.Column<int>(type: "int", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DeletedByUserId = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_HubInvitations", x => x.Id);
                    table.ForeignKey(
                        name: "FK_HubInvitations_AspNetUsers_InvitedByUserId",
                        column: x => x.InvitedByUserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_HubInvitations_AspNetUsers_InvitedUserId",
                        column: x => x.InvitedUserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_HubInvitations_DealHubs_HubId",
                        column: x => x.HubId,
                        principalTable: "DealHubs",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "HubMessages",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    HubId = table.Column<int>(type: "int", nullable: false),
                    UserId = table.Column<int>(type: "int", nullable: false),
                    MessageText = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    MessageType = table.Column<int>(type: "int", nullable: false),
                    AttachmentUrl = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    SentAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    EditedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CreatedByUserId = table.Column<int>(type: "int", nullable: true),
                    UpdatedByUserId = table.Column<int>(type: "int", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DeletedByUserId = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_HubMessages", x => x.Id);
                    table.ForeignKey(
                        name: "FK_HubMessages_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_HubMessages_DealHubs_HubId",
                        column: x => x.HubId,
                        principalTable: "DealHubs",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "HubParticipants",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    HubId = table.Column<int>(type: "int", nullable: false),
                    UserId = table.Column<int>(type: "int", nullable: false),
                    IsOwner = table.Column<bool>(type: "bit", nullable: false),
                    Status = table.Column<int>(type: "int", nullable: false),
                    JoinedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    LeftAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    ApprovedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    RejectedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CreatedByUserId = table.Column<int>(type: "int", nullable: true),
                    UpdatedByUserId = table.Column<int>(type: "int", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DeletedByUserId = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_HubParticipants", x => x.Id);
                    table.ForeignKey(
                        name: "FK_HubParticipants_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_HubParticipants_DealHubs_HubId",
                        column: x => x.HubId,
                        principalTable: "DealHubs",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.InsertData(
                table: "Categories",
                columns: new[] { "Id", "CreatedAt", "CreatedByUserId", "DeletedAt", "DeletedByUserId", "IconUrl", "IsActive", "IsDeleted", "NameAr", "NameEn", "UpdatedAt", "UpdatedByUserId" },
                values: new object[,]
                {
                    { 1, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2290), null, null, null, "/icons/food.png", true, false, "مطاعم وأكل", "Food & Restaurants", null, null },
                    { 2, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2291), null, null, null, "/icons/fashion.png", true, false, "أزياء وملابس", "Fashion & Clothing", null, null },
                    { 3, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2293), null, null, null, "/icons/electronics.png", true, false, "إلكترونيات", "Electronics", null, null },
                    { 4, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2294), null, null, null, "/icons/travel.png", true, false, "سفر وسياحة", "Travel & Tourism", null, null },
                    { 5, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2294), null, null, null, "/icons/health.png", true, false, "صحة وجمال", "Health & Beauty", null, null },
                    { 6, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2295), null, null, null, "/icons/sports.png", true, false, "رياضة ولياقة", "Sports & Fitness", null, null },
                    { 7, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2296), null, null, null, "/icons/home.png", true, false, "منزل وأثاث", "Home & Furniture", null, null },
                    { 8, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2297), null, null, null, "/icons/services.png", true, false, "خدمات", "Services", null, null }
                });

            migrationBuilder.InsertData(
                table: "Governorates",
                columns: new[] { "Id", "Code", "CreatedAt", "CreatedByUserId", "DeletedAt", "DeletedByUserId", "IsDeleted", "NameAr", "NameEn", "UpdatedAt", "UpdatedByUserId" },
                values: new object[,]
                {
                    { 1, "CAI", new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1967), null, null, null, false, "القاهرة", "Cairo", null, null },
                    { 2, "ALX", new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1970), null, null, null, false, "الإسكندرية", "Alexandria", null, null },
                    { 3, "GIZ", new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1972), null, null, null, false, "الجيزة", "Giza", null, null },
                    { 4, "DKH", new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1972), null, null, null, false, "الدقهلية", "Dakahlia", null, null },
                    { 5, "RDS", new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1973), null, null, null, false, "البحر الأحمر", "Red Sea", null, null },
                    { 6, "BHR", new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1974), null, null, null, false, "البحيرة", "Beheira", null, null },
                    { 7, "FYM", new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1975), null, null, null, false, "الفيوم", "Fayoum", null, null },
                    { 8, "GRB", new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1977), null, null, null, false, "الغربية", "Gharbia", null, null },
                    { 9, "ISM", new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1978), null, null, null, false, "الإسماعيلية", "Ismailia", null, null },
                    { 10, "MNF", new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1979), null, null, null, false, "المنوفية", "Menofia", null, null },
                    { 11, "QLY", new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1980), null, null, null, false, "القليوبية", "Qalyubia", null, null },
                    { 12, "WAD", new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1981), null, null, null, false, "الوادي الجديد", "New Valley", null, null },
                    { 13, "SHQ", new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1982), null, null, null, false, "الشرقية", "Sharqia", null, null },
                    { 14, "SUZ", new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1982), null, null, null, false, "السويس", "Suez", null, null },
                    { 15, "ASW", new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1983), null, null, null, false, "أسوان", "Aswan", null, null },
                    { 16, "AST", new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1984), null, null, null, false, "أسيوط", "Assiut", null, null },
                    { 17, "BNS", new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1985), null, null, null, false, "بني سويف", "Beni Suef", null, null },
                    { 18, "DM", new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1986), null, null, null, false, "دمياط", "Damietta", null, null },
                    { 19, "KFS", new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1986), null, null, null, false, "كفر الشيخ", "Kafr El-Sheikh", null, null },
                    { 20, "LX", new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1987), null, null, null, false, "الأقصر", "Luxor", null, null },
                    { 21, "MT", new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1988), null, null, null, false, "مطروح", "Matruh", null, null },
                    { 23, "MN", new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1988), null, null, null, false, "المنيا", "Minya", null, null },
                    { 24, "MNF", new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1989), null, null, null, false, "المنوفية", "Monufia", null, null },
                    { 25, "NS", new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1990), null, null, null, false, "شمال سيناء", "North Sinai", null, null },
                    { 26, "PTS", new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1991), null, null, null, false, "بور سعيد", "Port Said", null, null },
                    { 27, "SS", new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1992), null, null, null, false, "جنوب سيناء", "South Sinai", null, null }
                });

            migrationBuilder.InsertData(
                table: "Cities",
                columns: new[] { "Id", "CreatedAt", "CreatedByUserId", "DeletedAt", "DeletedByUserId", "GovernorateId", "IsDeleted", "NameAr", "NameEn", "UpdatedAt", "UpdatedByUserId" },
                values: new object[,]
                {
                    { 1, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2162), null, null, null, 1, false, "مدينة القاهرة", "Cairo City", null, null },
                    { 2, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2164), null, null, null, 1, false, "حلوان", "Helwan", null, null },
                    { 3, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2165), null, null, null, 1, false, "السادس من أكتوبر", "6th of October", null, null },
                    { 4, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2166), null, null, null, 1, false, "القاهرة الجديدة", "New Cairo", null, null },
                    { 5, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2167), null, null, null, 1, false, "المعادي", "Maadi", null, null },
                    { 6, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2168), null, null, null, 2, false, "مدينة الإسكندرية", "Alexandria City", null, null },
                    { 7, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2168), null, null, null, 2, false, "برج العرب", "Borg El Arab", null, null },
                    { 8, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2169), null, null, null, 2, false, "العاصمة الإدارية الجديدة", "New Administrative Capital", null, null },
                    { 9, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2170), null, null, null, 3, false, "مدينة الجيزة", "Giza City", null, null },
                    { 10, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2171), null, null, null, 3, false, "مدينة السادس من أكتوبر", "6th of October City", null, null },
                    { 11, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2174), null, null, null, 3, false, "الشيخ زايد", "Sheikh Zayed", null, null },
                    { 12, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2175), null, null, null, 3, false, "زاوية الحمراء", "Zawiya El Hamra", null, null },
                    { 13, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2175), null, null, null, 4, false, "المنصورة", "Mansoura", null, null },
                    { 14, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2176), null, null, null, 4, false, "طلخا", "Talkha", null, null },
                    { 15, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2177), null, null, null, 4, false, "آجا", "Aga", null, null },
                    { 16, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2178), null, null, null, 4, false, "سنبلاوين", "Sinbellawain", null, null },
                    { 17, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2179), null, null, null, 5, false, "الغردقة", "Hurghada", null, null },
                    { 18, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2181), null, null, null, 5, false, "سفاجا", "Safaga", null, null },
                    { 19, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2182), null, null, null, 5, false, "مرسى علم", "Marsa Alam", null, null },
                    { 20, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2182), null, null, null, 6, false, "دمنهور", "Damanhur", null, null },
                    { 21, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2183), null, null, null, 6, false, "رشيد", "Rashid", null, null },
                    { 22, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2184), null, null, null, 6, false, "كفر الدوار", "Kafr El Dawwar", null, null },
                    { 23, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2185), null, null, null, 7, false, "مدينة الفيوم", "Fayoum City", null, null },
                    { 24, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2186), null, null, null, 7, false, "سنورس", "Sennuris", null, null },
                    { 25, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2186), null, null, null, 7, false, "إبشواي", "Ibshaway", null, null },
                    { 26, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2187), null, null, null, 8, false, "طنطا", "Tanta", null, null },
                    { 27, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2188), null, null, null, 8, false, "كفر الزيات", "Kafr El Zayat", null, null },
                    { 28, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2189), null, null, null, 8, false, "سمنود", "Samannoud", null, null },
                    { 29, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2189), null, null, null, 9, false, "مدينة الإسماعيلية", "Ismailia City", null, null },
                    { 30, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2190), null, null, null, 9, false, "بور توفيق", "Port Tawfik", null, null },
                    { 31, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2191), null, null, null, 10, false, "شبين الكوم", "Shibin El Kom", null, null },
                    { 32, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2192), null, null, null, 10, false, "منوف", "Menouf", null, null },
                    { 33, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2192), null, null, null, 11, false, "بنها", "Benha", null, null },
                    { 34, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2193), null, null, null, 11, false, "قليوب", "Qalyub", null, null },
                    { 35, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2194), null, null, null, 11, false, "شبرا الخيمة", "Shubra El Khayma", null, null },
                    { 36, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2195), null, null, null, 12, false, "الخارجة", "Kharga", null, null },
                    { 37, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2195), null, null, null, 12, false, "الداخلة", "Dakhla", null, null },
                    { 38, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2196), null, null, null, 13, false, "الزقازيق", "Zagazig", null, null },
                    { 39, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2197), null, null, null, 13, false, "الإسماعيلية", "Ismailia", null, null },
                    { 40, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2198), null, null, null, 13, false, "بلبيس", "Bilbeis", null, null },
                    { 41, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2198), null, null, null, 14, false, "مدينة السويس", "Suez City", null, null },
                    { 42, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2199), null, null, null, 14, false, "عين السخنة", "Ain Sokhna", null, null },
                    { 43, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2201), null, null, null, 15, false, "مدينة أسوان", "Aswan City", null, null },
                    { 44, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2202), null, null, null, 15, false, "أبو سمبل", "Abu Simbel", null, null },
                    { 45, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2202), null, null, null, 16, false, "مدينة أسيوط", "Assiut City", null, null },
                    { 46, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2203), null, null, null, 16, false, "ديروط", "Dayrut", null, null },
                    { 47, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2204), null, null, null, 17, false, "مدينة بني سويف", "Beni Suef City", null, null },
                    { 48, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2205), null, null, null, 17, false, "فاشن", "Fashn", null, null },
                    { 49, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2206), null, null, null, 18, false, "مدينة دمياط", "Damietta City", null, null },
                    { 50, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2206), null, null, null, 18, false, "دمياط الجديدة", "New Damietta", null, null },
                    { 51, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2207), null, null, null, 19, false, "مدينة كفر الشيخ", "Kafr El-Sheikh City", null, null },
                    { 52, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2214), null, null, null, 19, false, "ديسوق", "Desouq", null, null },
                    { 53, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2215), null, null, null, 20, false, "مدينة الأقصر", "Luxor City", null, null },
                    { 54, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2216), null, null, null, 20, false, "الكرنك", "Karnak", null, null },
                    { 55, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2217), null, null, null, 21, false, "مرسى مطروح", "Marsa Matruh", null, null },
                    { 56, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2218), null, null, null, 21, false, "سيوة", "Siwa", null, null },
                    { 57, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2218), null, null, null, 23, false, "مدينة المنيا", "Minya City", null, null },
                    { 58, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2219), null, null, null, 23, false, "بني مزار", "Beni Mazar", null, null },
                    { 59, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2220), null, null, null, 24, false, "شبين الكوم", "Shibin El Kom", null, null },
                    { 60, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2221), null, null, null, 24, false, "منوف", "Menouf", null, null },
                    { 61, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2221), null, null, null, 25, false, "العريش", "Arish", null, null },
                    { 62, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2222), null, null, null, 25, false, "رفح", "Rafah", null, null },
                    { 63, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2223), null, null, null, 26, false, "مدينة بور سعيد", "Port Said City", null, null },
                    { 64, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2224), null, null, null, 26, false, "بور فؤاد", "Port Fuad", null, null },
                    { 65, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2224), null, null, null, 27, false, "شرم الشيخ", "Sharm El-Sheikh", null, null },
                    { 66, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2225), null, null, null, 27, false, "داهب", "Dahab", null, null },
                    { 67, new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2226), null, null, null, 27, false, "نويبع", "Nuweiba", null, null }
                });

            migrationBuilder.CreateIndex(
                name: "IX_AspNetRoleClaims_RoleId",
                table: "AspNetRoleClaims",
                column: "RoleId");

            migrationBuilder.CreateIndex(
                name: "RoleNameIndex",
                table: "AspNetRoles",
                column: "NormalizedName",
                unique: true,
                filter: "[NormalizedName] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_AspNetUserClaims_UserId",
                table: "AspNetUserClaims",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_AspNetUserLogins_UserId",
                table: "AspNetUserLogins",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_AspNetUserRoles_RoleId",
                table: "AspNetUserRoles",
                column: "RoleId");

            migrationBuilder.CreateIndex(
                name: "EmailIndex",
                table: "AspNetUsers",
                column: "NormalizedEmail");

            migrationBuilder.CreateIndex(
                name: "IX_AspNetUsers_CityId",
                table: "AspNetUsers",
                column: "CityId");

            migrationBuilder.CreateIndex(
                name: "IX_AspNetUsers_GovernorateId",
                table: "AspNetUsers",
                column: "GovernorateId");

            migrationBuilder.CreateIndex(
                name: "UserNameIndex",
                table: "AspNetUsers",
                column: "NormalizedUserName",
                unique: true,
                filter: "[NormalizedUserName] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_AuditLogs_UserId",
                table: "AuditLogs",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_Cities_GovernorateId",
                table: "Cities",
                column: "GovernorateId");

            migrationBuilder.CreateIndex(
                name: "IX_DealHubs_CityId",
                table: "DealHubs",
                column: "CityId");

            migrationBuilder.CreateIndex(
                name: "IX_DealHubs_CreatedAt",
                table: "DealHubs",
                column: "CreatedAt");

            migrationBuilder.CreateIndex(
                name: "IX_DealHubs_CreatedByUserId",
                table: "DealHubs",
                column: "CreatedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_DealHubs_GovernorateId",
                table: "DealHubs",
                column: "GovernorateId");

            migrationBuilder.CreateIndex(
                name: "IX_DealHubs_HubCode",
                table: "DealHubs",
                column: "HubCode",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_DealHubs_OfferId",
                table: "DealHubs",
                column: "OfferId");

            migrationBuilder.CreateIndex(
                name: "IX_DealHubs_Status",
                table: "DealHubs",
                column: "Status");

            migrationBuilder.CreateIndex(
                name: "IX_HubInvitations_ExpiresAt",
                table: "HubInvitations",
                column: "ExpiresAt");

            migrationBuilder.CreateIndex(
                name: "IX_HubInvitations_HubId",
                table: "HubInvitations",
                column: "HubId");

            migrationBuilder.CreateIndex(
                name: "IX_HubInvitations_InvitationCode",
                table: "HubInvitations",
                column: "InvitationCode",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_HubInvitations_InvitedByUserId",
                table: "HubInvitations",
                column: "InvitedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_HubInvitations_InvitedUserId",
                table: "HubInvitations",
                column: "InvitedUserId");

            migrationBuilder.CreateIndex(
                name: "IX_HubMessages_HubId",
                table: "HubMessages",
                column: "HubId");

            migrationBuilder.CreateIndex(
                name: "IX_HubMessages_SentAt",
                table: "HubMessages",
                column: "SentAt");

            migrationBuilder.CreateIndex(
                name: "IX_HubMessages_UserId",
                table: "HubMessages",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_HubParticipants_HubId",
                table: "HubParticipants",
                column: "HubId");

            migrationBuilder.CreateIndex(
                name: "IX_HubParticipants_HubId_UserId",
                table: "HubParticipants",
                columns: new[] { "HubId", "UserId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_HubParticipants_UserId",
                table: "HubParticipants",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_Notifications_CreatedAt",
                table: "Notifications",
                column: "CreatedAt");

            migrationBuilder.CreateIndex(
                name: "IX_Notifications_IsRead",
                table: "Notifications",
                column: "IsRead");

            migrationBuilder.CreateIndex(
                name: "IX_Notifications_UserId",
                table: "Notifications",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_OfferCities_CityId",
                table: "OfferCities",
                column: "CityId");

            migrationBuilder.CreateIndex(
                name: "IX_OfferCities_OfferId",
                table: "OfferCities",
                column: "OfferId");

            migrationBuilder.CreateIndex(
                name: "IX_OfferGovernorates_GovernorateId",
                table: "OfferGovernorates",
                column: "GovernorateId");

            migrationBuilder.CreateIndex(
                name: "IX_OfferGovernorates_OfferId_GovernorateId",
                table: "OfferGovernorates",
                columns: new[] { "OfferId", "GovernorateId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Offers_CategoryId",
                table: "Offers",
                column: "CategoryId");

            migrationBuilder.CreateIndex(
                name: "IX_Offers_CreatedAt",
                table: "Offers",
                column: "CreatedAt");

            migrationBuilder.CreateIndex(
                name: "IX_Offers_CreatedByUserId",
                table: "Offers",
                column: "CreatedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_Offers_Status",
                table: "Offers",
                column: "Status");

            migrationBuilder.CreateIndex(
                name: "IX_Offers_ValidUntil",
                table: "Offers",
                column: "ValidUntil");

            migrationBuilder.CreateIndex(
                name: "IX_Subscriptions_ExpiryDate",
                table: "Subscriptions",
                column: "ExpiryDate");

            migrationBuilder.CreateIndex(
                name: "IX_Subscriptions_IsActive",
                table: "Subscriptions",
                column: "IsActive");

            migrationBuilder.CreateIndex(
                name: "IX_Subscriptions_UserId",
                table: "Subscriptions",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_UserPreferences_UserId",
                table: "UserPreferences",
                column: "UserId",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "AspNetRoleClaims");

            migrationBuilder.DropTable(
                name: "AspNetUserClaims");

            migrationBuilder.DropTable(
                name: "AspNetUserLogins");

            migrationBuilder.DropTable(
                name: "AspNetUserRoles");

            migrationBuilder.DropTable(
                name: "AspNetUserTokens");

            migrationBuilder.DropTable(
                name: "AuditLogs");

            migrationBuilder.DropTable(
                name: "HubInvitations");

            migrationBuilder.DropTable(
                name: "HubMessages");

            migrationBuilder.DropTable(
                name: "HubParticipants");

            migrationBuilder.DropTable(
                name: "Notifications");

            migrationBuilder.DropTable(
                name: "OfferCities");

            migrationBuilder.DropTable(
                name: "OfferGovernorates");

            migrationBuilder.DropTable(
                name: "Subscriptions");

            migrationBuilder.DropTable(
                name: "UserPreferences");

            migrationBuilder.DropTable(
                name: "UserReports");

            migrationBuilder.DropTable(
                name: "AspNetRoles");

            migrationBuilder.DropTable(
                name: "DealHubs");

            migrationBuilder.DropTable(
                name: "Offers");

            migrationBuilder.DropTable(
                name: "AspNetUsers");

            migrationBuilder.DropTable(
                name: "Categories");

            migrationBuilder.DropTable(
                name: "Cities");

            migrationBuilder.DropTable(
                name: "Governorates");
        }
    }
}
