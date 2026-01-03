using DealHub.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication.Google;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Security.Claims;
using System.Text;
using DealHub.Domain.Entities;
using DealHub.Application;
using DealHub.Application.Options;
using DealHub.Application.Interfaces.Services;
using DealHub.Application.Services.Chatbot;
using DealHub.Application.Services.VectorDb;
using DealHub.Infrastructure.Services;
using DealHub.Infrastructure.Services.Chatbot;
using DealHub.Infrastructure.Services.VectorDb;
using Microsoft.OpenApi.Models;
using Serilog;
using FluentValidation;
using FluentValidation.AspNetCore;
using Microsoft.AspNetCore.Authentication.OAuth;
using Microsoft.AspNetCore.Authentication.OAuth.Claims;
using MediatR;
using DealHub.API.Hubs;
using DealHub.Domain.Common;
using System.Text.Json;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.FileProviders;
using System.IO;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

// === DbContext ===
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection"),
        b => b.MigrationsAssembly("DealHub.Infrastructure")
    )
);

// === UnitOfWork ===
builder.Services.AddScoped<DealHub.Domain.Common.IUnitOfWork, DealHub.Infrastructure.Data.UnitOfWork>();
builder.Services.AddScoped(typeof(IGenericRepository<>), typeof(GenericRepository<>));

// === Chatbot / Vector DB ===
builder.Services.AddScoped<IVectorDbService, ChromaDbService>();
builder.Services.AddScoped<IChatbotService, OllamaChatbotService>();

// === Options ===
builder.Services.Configure<JwtOptions>(builder.Configuration.GetSection("Authentication:Jwt"));

// === Identity & Authentication (JWT default) ===
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = builder.Configuration["Authentication:Jwt:Issuer"],
        ValidAudience = builder.Configuration["Authentication:Jwt:Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(builder.Configuration["Authentication:Jwt:Key"]))
    };
    options.SaveToken = true;
    
    // Support JWT token in query string for SignalR WebSocket connections
    options.Events = new JwtBearerEvents
    {
        OnMessageReceived = context =>
        {
            var accessToken = context.Request.Query["access_token"];
            var path = context.HttpContext.Request.Path;
            
            // If the request is for SignalR hub, extract token from query string
            if (!string.IsNullOrEmpty(accessToken) && path.StartsWithSegments("/hubs"))
            {
                context.Token = accessToken;
            }
            return Task.CompletedTask;
        }
    };
})
.AddGoogle(GoogleDefaults.AuthenticationScheme, options =>
{
    options.ClientId = builder.Configuration["Authentication:Google:ClientId"];
    options.ClientSecret = builder.Configuration["Authentication:Google:ClientSecret"];
    options.CallbackPath = "/signin-google";
    options.SignInScheme = IdentityConstants.ExternalScheme;
    options.Scope.Add("email");
    options.Scope.Add("profile");
    options.Events = new OAuthEvents
    {
        OnCreatingTicket = context =>
        {
            try
            {
                if (context.User.ValueKind == JsonValueKind.Object && context.User.TryGetProperty("picture", out var picProp))
                {
                    var picture = picProp.GetString();
                    if (!string.IsNullOrEmpty(picture))
                    {
                        context.Identity?.AddClaim(new Claim("urn:google:picture", picture));
                    }
                }
            }
            catch { }
            return Task.CompletedTask;
        },
        OnRemoteFailure = ctx =>
        {
            ctx.HandleResponse();
            ctx.Response.StatusCode = 400;
            ctx.Response.ContentType = "application/json";
            var payload = JsonSerializer.Serialize(new { error = "OAuthFailure", detail = ctx.Failure?.Message });
            return ctx.Response.WriteAsync(payload);
        }
    };
});

// Add Identity services
builder.Services.AddIdentity<ApplicationUser, IdentityRole<int>>(options =>
{
    options.User.RequireUniqueEmail = true;
    options.SignIn.RequireConfirmedEmail = true; // Email verified for Google users
    options.Password.RequiredLength = 8;
    options.Password.RequireDigit = true;
    options.Password.RequireLowercase = true;
    options.Password.RequireUppercase = true;
})
.AddEntityFrameworkStores<ApplicationDbContext>()
.AddDefaultTokenProviders();

// Configure external login providers
builder.Services.ConfigureApplicationCookie(options =>
{
    options.LoginPath = "/login";
    options.LogoutPath = "/logout";
    options.AccessDeniedPath = "/access-denied";
});

// Ensure APIs challenge with JWT (not cookies). Identity can override defaults, so set again here.
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
});

// === Application Services ===
builder.Services.AddMediatR(typeof(AssemblyMarker).Assembly);
builder.Services.AddAutoMapper(typeof(AssemblyMarker).Assembly);
builder.Services.AddFluentValidationAutoValidation().AddFluentValidationClientsideAdapters();
builder.Services.AddValidatorsFromAssemblyContaining<AssemblyMarker>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IUserStatusGuard, UserStatusGuard>();

// === SignalR Hub Notification Service ===
builder.Services.AddScoped<IHubNotificationService, HubNotificationService>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("DevCors", policy =>
        policy.WithOrigins("http://localhost:4200", "https://localhost:7068")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials());
    options.AddPolicy("ProdCors", policy =>
        policy.WithOrigins("https://app.dealhub.com")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials());
});

// Add Caching (Redis)
builder.Services.AddStackExchangeRedisCache(options =>
{
    options.Configuration = builder.Configuration.GetConnectionString("Redis") ?? "localhost:6379";
});

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
        options.JsonSerializerOptions.DictionaryKeyPolicy = JsonNamingPolicy.CamelCase;
        options.JsonSerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter());
    });
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSignalR();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "DealHub API", Version = "v1" });
    var jwtScheme = new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Enter 'Bearer {token}'"
    };
    c.AddSecurityDefinition("Bearer", jwtScheme);
    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
            },
            new List<string>()
        }
    });
});

// === Serilog ===
builder.Host.UseSerilog((context, services, config) =>
{
    config.ReadFrom.Configuration(context.Configuration)
          .ReadFrom.Services(services)
          .Enrich.FromLogContext()
          .WriteTo.Console();
});

builder.Services.AddHealthChecks();
builder.Services.AddProblemDetails();

var app = builder.Build();

// Ensure uploads directory exists and expose it for static file serving (including /api/uploads compatibility)
var uploadsRoot = Path.Combine(app.Environment.WebRootPath ?? Path.Combine(app.Environment.ContentRootPath, "wwwroot"), "uploads");
Directory.CreateDirectory(uploadsRoot);

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
    app.UseDeveloperExceptionPage(); // Show detailed errors in dev
}
else
{
    app.UseExceptionHandler(); // Use generic handler in production only
}

app.UseHttpsRedirection();
app.UseStaticFiles();
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(uploadsRoot),
    RequestPath = "/uploads"
});
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(uploadsRoot),
    RequestPath = "/api/uploads"
});
app.UseSerilogRequestLogging();

if (app.Environment.IsDevelopment())
{
    app.UseCors("DevCors");
}
else
{
    app.UseCors("ProdCors");
}

app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.MapHub<DealHubHub>("/hubs/dealhub");
app.MapHealthChecks("/health");

// Seed roles and default admin
await SeedRolesAndAdminAsync(app);

app.Run();

// Role seeding method
async Task SeedRolesAndAdminAsync(WebApplication app)
{
    using var scope = app.Services.CreateScope();
    var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole<int>>>();
    var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();

    // Create roles if they don't exist
    string[] roles = { "Admin", "User" };
    foreach (var role in roles)
    {
        if (!await roleManager.RoleExistsAsync(role))
        {
            await roleManager.CreateAsync(new IdentityRole<int> { Name = role });
        }
    }

    // Create default admin if doesn't exist
    var adminEmail = app.Configuration["AdminSettings:Email"] ?? "admin@dealhub.com";
    var adminPassword = app.Configuration["AdminSettings:Password"] ?? "Admin@123456";

    var adminUser = await userManager.FindByEmailAsync(adminEmail);
    if (adminUser == null)
    {
        adminUser = new ApplicationUser
        {
            Email = adminEmail,
            UserName = adminEmail,
            FirstName = "System",
            LastName = "Admin",
            EmailConfirmed = true,
            ProfileImageUrl = string.Empty,
            PhoneNumber = string.Empty
        };

        var result = await userManager.CreateAsync(adminUser, adminPassword);
        if (result.Succeeded)
        {
            await userManager.AddToRoleAsync(adminUser, "Admin");
        }
    }
    else if (!await userManager.IsInRoleAsync(adminUser, "Admin"))
    {
        await userManager.AddToRoleAsync(adminUser, "Admin");
    }
}
