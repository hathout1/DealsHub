using DealHub.Domain.Entities;
using DealHub.Domain.Enums;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Hub = DealHub.Domain.Entities.DealHub;

namespace DealHub.Infrastructure.Data.Seeders
{
    /// <summary>
    /// Seeds test data for development and testing purposes.
    /// Run this after SeedRolesAndAdminAsync in Program.cs
    /// </summary>
    public static class TestDataSeeder
    {
        public static async Task SeedTestDataAsync(IServiceProvider serviceProvider)
        {
            using var scope = serviceProvider.CreateScope();
            var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
            var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();

            // Check if test data already exists
            if (await context.Users.AnyAsync(u => u.Email == "ahmed.hassan@test.com"))
            {
                return; // Test data already seeded
            }

            // === 1. Create Test Users ===
            var testUsers = await CreateTestUsersAsync(userManager);
            
            // === 2. Create Test Offers ===
            var offers = await CreateTestOffersAsync(context, testUsers);
            
            // === 3. Create Offer-Governorate Associations ===
            await CreateOfferGovernoratesAsync(context, offers);
            
            // === 4. Create Test Hubs ===
            var hubs = await CreateTestHubsAsync(context, testUsers, offers);
            
            // === 5. Create Hub Participants ===
            await CreateHubParticipantsAsync(context, testUsers, hubs);

            await context.SaveChangesAsync();
        }

        private static async Task<Dictionary<string, ApplicationUser>> CreateTestUsersAsync(
            UserManager<ApplicationUser> userManager)
        {
            var users = new Dictionary<string, ApplicationUser>();
            var password = "Test@123456";

            // User 1: Ahmed Hassan - Cairo
            var ahmed = new ApplicationUser
            {
                Email = "ahmed.hassan@test.com",
                UserName = "ahmed.hassan@test.com",
                FirstName = "Ahmed",
                LastName = "Hassan",
                PhoneNumber = "01012345678",
                GovernorateId = 1, // Cairo
                CityId = 1,        // Cairo City
                EmailConfirmed = true,
                Status = UserStatus.Active,
                ProfileImageUrl = "https://i.pravatar.cc/150?u=ahmed"
            };
            var ahmedResult = await userManager.CreateAsync(ahmed, password);
            if (ahmedResult.Succeeded)
            {
                await userManager.AddToRoleAsync(ahmed, "User");
                users["ahmed"] = ahmed;
            }

            // User 2: Sara Mohamed - Alexandria
            var sara = new ApplicationUser
            {
                Email = "sara.mohamed@test.com",
                UserName = "sara.mohamed@test.com",
                FirstName = "Sara",
                LastName = "Mohamed",
                PhoneNumber = "01123456789",
                GovernorateId = 2, // Alexandria
                CityId = 6,        // Alexandria City
                EmailConfirmed = true,
                Status = UserStatus.Active,
                ProfileImageUrl = "https://i.pravatar.cc/150?u=sara"
            };
            var saraResult = await userManager.CreateAsync(sara, password);
            if (saraResult.Succeeded)
            {
                await userManager.AddToRoleAsync(sara, "User");
                users["sara"] = sara;
            }

            // User 3: Mohamed Ali - Giza
            var mohamed = new ApplicationUser
            {
                Email = "mohamed.ali@test.com",
                UserName = "mohamed.ali@test.com",
                FirstName = "Mohamed",
                LastName = "Ali",
                PhoneNumber = "01234567890",
                GovernorateId = 3, // Giza
                CityId = 9,        // Giza City
                EmailConfirmed = true,
                Status = UserStatus.Active,
                ProfileImageUrl = "https://i.pravatar.cc/150?u=mohamed"
            };
            var mohamedResult = await userManager.CreateAsync(mohamed, password);
            if (mohamedResult.Succeeded)
            {
                await userManager.AddToRoleAsync(mohamed, "User");
                users["mohamed"] = mohamed;
            }

            // User 4: Fatma Ibrahim - New Cairo
            var fatma = new ApplicationUser
            {
                Email = "fatma.ibrahim@test.com",
                UserName = "fatma.ibrahim@test.com",
                FirstName = "Fatma",
                LastName = "Ibrahim",
                PhoneNumber = "01098765432",
                GovernorateId = 1, // Cairo
                CityId = 4,        // New Cairo
                EmailConfirmed = true,
                Status = UserStatus.Active,
                ProfileImageUrl = "https://i.pravatar.cc/150?u=fatma"
            };
            var fatmaResult = await userManager.CreateAsync(fatma, password);
            if (fatmaResult.Succeeded)
            {
                await userManager.AddToRoleAsync(fatma, "User");
                users["fatma"] = fatma;
            }

            // User 5: Khaled Mahmoud - Mansoura
            var khaled = new ApplicationUser
            {
                Email = "khaled.mahmoud@test.com",
                UserName = "khaled.mahmoud@test.com",
                FirstName = "Khaled",
                LastName = "Mahmoud",
                PhoneNumber = "01187654321",
                GovernorateId = 4, // Dakahlia
                CityId = 13,       // Mansoura
                EmailConfirmed = true,
                Status = UserStatus.Active,
                ProfileImageUrl = "https://i.pravatar.cc/150?u=khaled"
            };
            var khaledResult = await userManager.CreateAsync(khaled, password);
            if (khaledResult.Succeeded)
            {
                await userManager.AddToRoleAsync(khaled, "User");
                users["khaled"] = khaled;
            }

            return users;
        }

        private static async Task<List<Offer>> CreateTestOffersAsync(
            ApplicationDbContext context,
            Dictionary<string, ApplicationUser> users)
        {
            var offers = new List<Offer>();
            var now = DateTime.UtcNow;

            // Offer 1: iPhone - Created by Ahmed - ACTIVE
            var iPhoneOffer = new Offer
            {
                Title = "iPhone 15 Pro Max - 50% Off",
                Description = "Brand new iPhone 15 Pro Max 256GB. Original sealed box with warranty. Group buying discount available!",
                OriginalPrice = 65000,
                DiscountedPrice = 32500,
                DiscountPercentage = 50,
                ImageUrls = "https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-15-pro-max-black-titanium,https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-15-pro-max-white-titanium",
                CategoryId = 3, // Electronics
                MerchantName = "Apple Store Egypt",
                MerchantContactInfo = "Cairo City Center - 01000000001",
                TermsAndConditions = "Valid for groups of 3+ members. Cannot be combined with other offers.",
                ValidFrom = now,
                ValidUntil = now.AddMonths(1),
                Status = OfferStatus.Active,
                CreatedByUserId = users["ahmed"].Id,
                CreatedAt = now.AddDays(-5)
            };
            offers.Add(iPhoneOffer);

            // Offer 2: Zara Fashion - Created by Sara - ACTIVE
            var zaraOffer = new Offer
            {
                Title = "Zara Winter Collection - Buy 2 Get 1 Free",
                Description = "Latest winter collection from Zara. Amazing group deal for fashion lovers!",
                OriginalPrice = 3000,
                DiscountedPrice = 2000,
                DiscountPercentage = 33,
                ImageUrls = "https://static.zara.net/photos/2023/I/0/1/p/0706/300/800/2/w/750/0706300800_1_1_1.jpg",
                CategoryId = 2, // Fashion
                MerchantName = "Zara Egypt",
                MerchantContactInfo = "City Stars Mall - 01000000002",
                TermsAndConditions = "Minimum 3 items per person. Valid in-store only.",
                ValidFrom = now,
                ValidUntil = now.AddMonths(2),
                Status = OfferStatus.Active,
                CreatedByUserId = users["sara"].Id,
                CreatedAt = now.AddDays(-4)
            };
            offers.Add(zaraOffer);

            // Offer 3: Pizza Hut - Created by Mohamed - ACTIVE
            var pizzaOffer = new Offer
            {
                Title = "Pizza Hut Group Deal - 40% Off",
                Description = "Order 5+ large pizzas and get 40% off total! Perfect for office parties.",
                OriginalPrice = 500,
                DiscountedPrice = 300,
                DiscountPercentage = 40,
                ImageUrls = "https://www.pizzahut.com/assets/w/images/homepage/pizza-hut-delivery.jpg,https://www.pizzahut.com/assets/w/images/homepage/pizza-varieties.jpg",
                CategoryId = 1, // Food
                MerchantName = "Pizza Hut",
                MerchantContactInfo = "Call: 19000 | WhatsApp: 01000000003",
                TermsAndConditions = "Delivery within Cairo only. Group of 5+ required.",
                ValidFrom = now,
                ValidUntil = now.AddDays(15),
                Status = OfferStatus.Active,
                CreatedByUserId = users["mohamed"].Id,
                CreatedAt = now.AddDays(-3)
            };
            offers.Add(pizzaOffer);

            // Offer 4: Hurghada Travel - Created by Fatma - REJECTED (example)
            var travelOffer = new Offer
            {
                Title = "Hurghada Resort Package - Group Discount",
                Description = "3 nights all-inclusive at 5-star resort. 35% off for groups of 4+!",
                OriginalPrice = 8000,
                DiscountedPrice = 5200,
                DiscountPercentage = 35,
                ImageUrls = "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800",
                CategoryId = 4, // Travel
                MerchantName = "TravelMaster Egypt",
                MerchantContactInfo = "info@travelmaster.eg | 01000000004",
                TermsAndConditions = "Based on availability. Blackout dates apply during holidays.",
                ValidFrom = now.AddDays(15),
                ValidUntil = now.AddMonths(4),
                Status = OfferStatus.Rejected,
                CreatedByUserId = users["fatma"].Id,
                CreatedAt = now.AddDays(-2)
            };
            offers.Add(travelOffer);

            // Offer 5: Gold's Gym - Created by Khaled - ACTIVE
            var gymOffer = new Offer
            {
                Title = "Gym Membership - 6 Months Group Deal",
                Description = "Premium gym membership at Gold's Gym. 45% off when 5+ friends join together!",
                OriginalPrice = 12000,
                DiscountedPrice = 6600,
                DiscountPercentage = 45,
                ImageUrls = "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800",
                CategoryId = 5, // Health & Beauty
                MerchantName = "Gold's Gym Egypt",
                MerchantContactInfo = "www.goldsgym.eg | 01000000005",
                TermsAndConditions = "6-month commitment required. Group must sign up on same day.",
                ValidFrom = now,
                ValidUntil = now.AddMonths(3),
                Status = OfferStatus.Active,
                CreatedByUserId = users["khaled"].Id,
                CreatedAt = now.AddDays(-1)
            };
            offers.Add(gymOffer);

            // Offer 6: Samsung TV - Created by Ahmed - PENDING (for admin testing)
            var samsungOffer = new Offer
            {
                Title = "Samsung 65\" QLED TV - Group Buy",
                Description = "Latest Samsung QLED 4K Smart TV. Group discount for bulk orders!",
                OriginalPrice = 45000,
                DiscountedPrice = 35000,
                DiscountPercentage = 22,
                ImageUrls = "https://images.samsung.com/is/image/samsung/assets/us/tvs/qled-tv/qled-gallery-desktop.jpg",
                CategoryId = 3, // Electronics
                MerchantName = "Samsung Egypt",
                MerchantContactInfo = "samsung.com/eg | 01000000006",
                TermsAndConditions = "Minimum 3 units. Free delivery included.",
                ValidFrom = now,
                ValidUntil = now.AddMonths(1),
                Status = OfferStatus.PendingApproval,
                CreatedByUserId = users["ahmed"].Id,
                CreatedAt = now
            };
            offers.Add(samsungOffer);

            // Offer 7: Coffee Shop - Created by Sara - PENDING
            var coffeeOffer = new Offer
            {
                Title = "Starbucks Coffee Cards - 30% Off",
                Description = "Buy 10+ Starbucks gift cards and get 30% discount. Perfect for coffee lovers!",
                OriginalPrice = 500,
                DiscountedPrice = 350,
                DiscountPercentage = 30,
                ImageUrls = "https://www.starbucks.com/weblx/images/card-designs/seasonal-design.jpg",
                CategoryId = 1, // Food
                MerchantName = "Starbucks Egypt",
                MerchantContactInfo = "starbucks.eg | 01000000007",
                TermsAndConditions = "Cards valid for 1 year. No cash value.",
                ValidFrom = now,
                ValidUntil = now.AddMonths(2),
                Status = OfferStatus.PendingApproval,
                CreatedByUserId = users["sara"].Id,
                CreatedAt = now
            };
            offers.Add(coffeeOffer);

            await context.Offers.AddRangeAsync(offers);
            await context.SaveChangesAsync();

            return offers;
        }

        private static async Task CreateOfferGovernoratesAsync(
            ApplicationDbContext context,
            List<Offer> offers)
        {
            var offerGovernorates = new List<OfferGovernorate>();

            // iPhone Offer (id=1) - Cairo, Giza
            offerGovernorates.Add(new OfferGovernorate { OfferId = offers[0].Id, GovernorateId = 1 });
            offerGovernorates.Add(new OfferGovernorate { OfferId = offers[0].Id, GovernorateId = 3 });

            // Zara Offer (id=2) - Cairo, Alexandria, Giza
            offerGovernorates.Add(new OfferGovernorate { OfferId = offers[1].Id, GovernorateId = 1 });
            offerGovernorates.Add(new OfferGovernorate { OfferId = offers[1].Id, GovernorateId = 2 });
            offerGovernorates.Add(new OfferGovernorate { OfferId = offers[1].Id, GovernorateId = 3 });

            // Pizza Offer (id=3) - Cairo only
            offerGovernorates.Add(new OfferGovernorate { OfferId = offers[2].Id, GovernorateId = 1 });

            // Travel Offer (id=4) - All major governorates
            offerGovernorates.Add(new OfferGovernorate { OfferId = offers[3].Id, GovernorateId = 1 });
            offerGovernorates.Add(new OfferGovernorate { OfferId = offers[3].Id, GovernorateId = 2 });
            offerGovernorates.Add(new OfferGovernorate { OfferId = offers[3].Id, GovernorateId = 3 });
            offerGovernorates.Add(new OfferGovernorate { OfferId = offers[3].Id, GovernorateId = 4 });
            offerGovernorates.Add(new OfferGovernorate { OfferId = offers[3].Id, GovernorateId = 5 });

            // Gym Offer (id=5) - Cairo, Alexandria, Giza
            offerGovernorates.Add(new OfferGovernorate { OfferId = offers[4].Id, GovernorateId = 1 });
            offerGovernorates.Add(new OfferGovernorate { OfferId = offers[4].Id, GovernorateId = 2 });
            offerGovernorates.Add(new OfferGovernorate { OfferId = offers[4].Id, GovernorateId = 3 });

            // Samsung Offer (id=6) - Cairo, Giza
            offerGovernorates.Add(new OfferGovernorate { OfferId = offers[5].Id, GovernorateId = 1 });
            offerGovernorates.Add(new OfferGovernorate { OfferId = offers[5].Id, GovernorateId = 3 });

            // Coffee Offer (id=7) - Cairo, Alexandria
            offerGovernorates.Add(new OfferGovernorate { OfferId = offers[6].Id, GovernorateId = 1 });
            offerGovernorates.Add(new OfferGovernorate { OfferId = offers[6].Id, GovernorateId = 2 });

            await context.OfferGovernorates.AddRangeAsync(offerGovernorates);
        }

        private static async Task<List<Hub>> CreateTestHubsAsync(
            ApplicationDbContext context,
            Dictionary<string, ApplicationUser> users,
            List<Offer> offers)
        {
            var hubs = new List<Hub>();
            var now = DateTime.UtcNow;

            // Hub 1: iPhone Hub - Cairo - Created by Ahmed (Public)
            var iPhoneHub1 = new Hub
            {
                OfferId = offers[0].Id, // iPhone offer
                HubCode = "IPHNE001",
                Title = "Cairo iPhone Group Buy - December",
                GovernorateId = 1,
                CityId = 1,
                MaxParticipants = 5,
                CurrentParticipants = 4, // Ahmed + Sara + Mohamed + Khaled
                Status = HubStatus.Open,
                IsPrivate = false,
                MeetupLocation = "City Stars Mall, Cairo - Near Apple Store",
                MeetupDate = now.AddDays(18),
                Notes = "Let's meet to buy together and get the group discount!",
                CreatedByUserId = users["ahmed"].Id,
                CreatedAt = now.AddDays(-3)
            };
            hubs.Add(iPhoneHub1);

            // Hub 2: Fashion Hub - Alexandria - Created by Sara (Public)
            var fashionHub = new Hub
            {
                OfferId = offers[1].Id, // Zara offer
                HubCode = "FASH0001",
                Title = "Alexandria Fashion Shopping Group",
                GovernorateId = 2,
                CityId = 6,
                MaxParticipants = 8,
                CurrentParticipants = 2, // Sara + Fatma
                Status = HubStatus.Open,
                IsPrivate = false,
                MeetupLocation = "San Stefano Mall, Alexandria",
                MeetupDate = now.AddDays(13),
                Notes = "Fashion lovers unite! Let's shop together 👗",
                CreatedByUserId = users["sara"].Id,
                CreatedAt = now.AddDays(-2)
            };
            hubs.Add(fashionHub);

            // Hub 3: Pizza Hub - Giza - Created by Mohamed (Private)
            var pizzaHub = new Hub
            {
                OfferId = offers[2].Id, // Pizza offer
                HubCode = "PIZZ0001",
                Title = "Office Pizza Party - IT Department",
                GovernorateId = 3,
                CityId = 9,
                MaxParticipants = 10,
                CurrentParticipants = 1, // Mohamed only
                Status = HubStatus.Open,
                IsPrivate = true,
                MeetupLocation = "Smart Village, Building B4, Giza",
                MeetupDate = now.AddDays(8),
                Notes = "IT team only! Share the hub code with colleagues.",
                CreatedByUserId = users["mohamed"].Id,
                CreatedAt = now.AddDays(-1)
            };
            hubs.Add(pizzaHub);

            // Hub 4: Another iPhone Hub - New Cairo - Created by Fatma (Public)
            var iPhoneHub2 = new Hub
            {
                OfferId = offers[0].Id, // iPhone offer
                HubCode = "IPHNE002",
                Title = "New Cairo iPhone Buyers",
                GovernorateId = 1,
                CityId = 4,
                MaxParticipants = 4,
                CurrentParticipants = 1, // Fatma only
                Status = HubStatus.Open,
                IsPrivate = false,
                MeetupLocation = "Cairo Festival City",
                MeetupDate = now.AddDays(20),
                Notes = "Meeting at Cairo Festival City for iPhone group purchase",
                CreatedByUserId = users["fatma"].Id,
                CreatedAt = now.AddHours(-12)
            };
            hubs.Add(iPhoneHub2);

            // Hub 5: Gym Hub - Cairo - Created by Khaled (Public)
            var gymHub = new Hub
            {
                OfferId = offers[4].Id, // Gym offer
                HubCode = "GYMM0001",
                Title = "Maadi Gym Buddies",
                GovernorateId = 1,
                CityId = 5,
                MaxParticipants = 6,
                CurrentParticipants = 2, // Khaled + Ahmed
                Status = HubStatus.Open,
                IsPrivate = false,
                MeetupLocation = "Gold's Gym - Maadi Branch",
                MeetupDate = now.AddDays(5),
                Notes = "Looking for gym partners in Maadi area!",
                CreatedByUserId = users["khaled"].Id,
                CreatedAt = now.AddHours(-6)
            };
            hubs.Add(gymHub);

            // Hub 6: Completed Hub (for testing completed status)
            var completedHub = new Hub
            {
                OfferId = offers[1].Id, // Zara offer
                HubCode = "COMP0001",
                Title = "Cairo Fashion - Completed Group",
                GovernorateId = 1,
                CityId = 1,
                MaxParticipants = 3,
                CurrentParticipants = 3,
                Status = HubStatus.Completed,
                IsPrivate = false,
                MeetupLocation = "Mall of Egypt",
                MeetupDate = now.AddDays(-5),
                Notes = "Group purchase completed successfully!",
                CreatedByUserId = users["ahmed"].Id,
                CreatedAt = now.AddDays(-10),
                CompletedAt = now.AddDays(-5)
            };
            hubs.Add(completedHub);

            await context.DealHubs.AddRangeAsync(hubs);
            await context.SaveChangesAsync();

            return hubs;
        }

        private static async Task CreateHubParticipantsAsync(
            ApplicationDbContext context,
            Dictionary<string, ApplicationUser> users,
            List<Hub> hubs)
        {
            var participants = new List<HubParticipant>();
            var now = DateTime.UtcNow;

            // Hub 1 (iPhone Cairo): Ahmed (owner), Sara, Mohamed, Khaled
            participants.Add(new HubParticipant
            {
                HubId = hubs[0].Id,
                UserId = users["ahmed"].Id,
                IsOwner = true,
                Status = ParticipantStatus.Active,
                JoinedAt = now.AddDays(-3)
            });
            participants.Add(new HubParticipant
            {
                HubId = hubs[0].Id,
                UserId = users["sara"].Id,
                IsOwner = false,
                Status = ParticipantStatus.Active,
                JoinedAt = now.AddDays(-2)
            });
            participants.Add(new HubParticipant
            {
                HubId = hubs[0].Id,
                UserId = users["mohamed"].Id,
                IsOwner = false,
                Status = ParticipantStatus.Active,
                JoinedAt = now.AddDays(-1)
            });
            participants.Add(new HubParticipant
            {
                HubId = hubs[0].Id,
                UserId = users["khaled"].Id,
                IsOwner = false,
                Status = ParticipantStatus.Active,
                JoinedAt = now.AddHours(-12)
            });

            // Hub 2 (Fashion Alexandria): Sara (owner), Fatma
            participants.Add(new HubParticipant
            {
                HubId = hubs[1].Id,
                UserId = users["sara"].Id,
                IsOwner = true,
                Status = ParticipantStatus.Active,
                JoinedAt = now.AddDays(-2)
            });
            participants.Add(new HubParticipant
            {
                HubId = hubs[1].Id,
                UserId = users["fatma"].Id,
                IsOwner = false,
                Status = ParticipantStatus.Active,
                JoinedAt = now.AddDays(-1)
            });

            // Hub 3 (Pizza Private): Mohamed (owner only)
            participants.Add(new HubParticipant
            {
                HubId = hubs[2].Id,
                UserId = users["mohamed"].Id,
                IsOwner = true,
                Status = ParticipantStatus.Active,
                JoinedAt = now.AddDays(-1)
            });

            // Hub 4 (iPhone New Cairo): Fatma (owner only)
            participants.Add(new HubParticipant
            {
                HubId = hubs[3].Id,
                UserId = users["fatma"].Id,
                IsOwner = true,
                Status = ParticipantStatus.Active,
                JoinedAt = now.AddHours(-12)
            });

            // Hub 5 (Gym Maadi): Khaled (owner), Ahmed
            participants.Add(new HubParticipant
            {
                HubId = hubs[4].Id,
                UserId = users["khaled"].Id,
                IsOwner = true,
                Status = ParticipantStatus.Active,
                JoinedAt = now.AddHours(-6)
            });
            participants.Add(new HubParticipant
            {
                HubId = hubs[4].Id,
                UserId = users["ahmed"].Id,
                IsOwner = false,
                Status = ParticipantStatus.Active,
                JoinedAt = now.AddHours(-3)
            });

            // Hub 6 (Completed): Ahmed (owner), Sara, Mohamed
            participants.Add(new HubParticipant
            {
                HubId = hubs[5].Id,
                UserId = users["ahmed"].Id,
                IsOwner = true,
                Status = ParticipantStatus.Active,
                JoinedAt = now.AddDays(-10)
            });
            participants.Add(new HubParticipant
            {
                HubId = hubs[5].Id,
                UserId = users["sara"].Id,
                IsOwner = false,
                Status = ParticipantStatus.Active,
                JoinedAt = now.AddDays(-9)
            });
            participants.Add(new HubParticipant
            {
                HubId = hubs[5].Id,
                UserId = users["mohamed"].Id,
                IsOwner = false,
                Status = ParticipantStatus.Active,
                JoinedAt = now.AddDays(-8)
            });

            await context.HubParticipants.AddRangeAsync(participants);
        }
    }
}
