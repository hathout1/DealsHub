// Application Layer Overview:
// This layer implements the CQRS pattern with MediatR for command and query handling.
// It contains:
// - DTOs (Requests and Responses) for API communication
// - Commands and Queries for business operations
// - Handlers for processing commands/queries
// - Validators for input validation using FluentValidation
// - Mappings for object conversions using AutoMapper
//
// Example features:
// - Auth: User registration, login, password reset
// - Hubs: Create, join, manage hubs
// - Users: Profile management, preferences
// - Offers: Posting, browsing offers
//
// Framework: .NET 9, MediatR, AutoMapper, FluentValidation
