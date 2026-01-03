using DealHub.Application.DTOs.Requests.Chatbot;
using DealHub.Application.DTOs.Responses.Chatbot;
using DealHub.Application.Services.Chatbot;
using DealHub.Application.Services.VectorDb;
using DealHub.Domain.Common;
using DealHub.Domain.Entities;
using DealHub.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using System.Net.Http.Json;
using System.Text.Json;

namespace DealHub.Infrastructure.Services.Chatbot
{
    public class OllamaChatbotService : IChatbotService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IVectorDbService _vectorDbService;
        private readonly ApplicationDbContext _context;
        private readonly IConfiguration _configuration;
        private readonly ILogger<OllamaChatbotService> _logger;
        private readonly HttpClient _hfClient;
        private readonly string _hfTextUrl;
        private readonly string _hfApiKey;

        public OllamaChatbotService(
            IUnitOfWork unitOfWork,
            IVectorDbService vectorDbService,
            ApplicationDbContext context,
            IConfiguration configuration,
            ILogger<OllamaChatbotService> logger)
        {
            _unitOfWork = unitOfWork;
            _vectorDbService = vectorDbService;
            _context = context;
            _configuration = configuration;
            _logger = logger;
            _hfApiKey = _configuration["HuggingFace:ApiKey"] ?? throw new InvalidOperationException("HuggingFace:ApiKey not set");
            _hfTextUrl = _configuration["HuggingFace:TextApiUrl"] ?? throw new InvalidOperationException("HuggingFace:TextApiUrl not set");
            _hfClient = new HttpClient();
            _hfClient.DefaultRequestHeaders.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", _hfApiKey);
        }

        public async Task<ChatbotResponse> ProcessQueryAsync(int userId, string query, string language = "ar", string? sessionId = null)
        {
            try
            {
                // Generate session ID if not provided
                var currentSessionId = sessionId ?? Guid.NewGuid().ToString();
                
                _logger.LogInformation("Processing chatbot query for user {UserId}, session {SessionId}: {Query}", userId, currentSessionId, query);

                // Step 1: Check for greetings first
                if (IsGreeting(query))
                {
                    var greetingResponse = GetGreetingResponse(query, language);

                    // Persist greeting exchange so it appears in history
                    var greetingChatMessage = new ChatMessage
                    {
                        UserId = userId,
                        SessionId = currentSessionId,
                        Message = query,
                        Response = greetingResponse,
                        Language = language
                    };
                    await _unitOfWork.ChatMessages.AddAsync(greetingChatMessage);
                    await _unitOfWork.SaveChangesAsync();

                    return new ChatbotResponse
                    {
                        Message = greetingResponse,
                        SessionId = currentSessionId,
                        Offers = new List<OfferSummary>(),
                        Statistics = new ChatStatistics(),
                        Suggestions = new List<string>()
                    };
                }

                // Step 2: Detect intent
                var intent = await DetectIntentAsync(query, language);
                _logger.LogInformation("Detected intent: {Intent}", intent);

                // Step 2.5: Extract category from query
                var requestedCategory = await ExtractCategoryFromQueryAsync(query, language);
                if (requestedCategory != null)
                {
                    _logger.LogInformation("Detected category filter: {Category}", requestedCategory.NameAr);
                }

                // Step 2: Search for similar offers using vector DB
                var similarOfferIds = await _vectorDbService.SearchSimilarOfferIdsAsync(query, limit: 20);
                _logger.LogInformation("Vector search returned {Count} offer IDs", similarOfferIds.Count);

                // Step 3: Fallback to database search if vector search returns nothing
                if (!similarOfferIds.Any())
                {
                    _logger.LogInformation("Vector search returned no results, falling back to database search");
                    
                    // Normalize query for Arabic text: remove "ال" (the), diacritics, and normalize letters
                    var normalizedQuery = NormalizeArabicText(query.ToLower());
                    _logger.LogInformation("Normalized query: {NormalizedQuery}", normalizedQuery);

                    var queryTokens = normalizedQuery
                        .Split(' ', StringSplitOptions.RemoveEmptyEntries)
                        .Where(t => t.Length >= 2)
                        .Distinct(StringComparer.Ordinal)
                        .ToList();

                    bool MatchesAnyToken(string normalizedText)
                    {
                        if (string.IsNullOrWhiteSpace(normalizedText))
                            return false;

                        if (queryTokens.Count == 0)
                            return normalizedText.Contains(normalizedQuery);

                        return queryTokens.Any(normalizedText.Contains);
                    }
                    
                    var allOffers = await _context.Offers
                        .Where(o => !o.IsDeleted && o.Status == Domain.Enums.OfferStatus.Active)
                        .Include(o => o.Category)
                        .Include(o => o.OfferCities)
                            .ThenInclude(oc => oc.City)
                        .Include(o => o.OfferGovernorates)
                            .ThenInclude(og => og.Governorate)
                        .ToListAsync();
                    
                    // Filter by matching title, description, category, city, or governorate with normalized text
                    similarOfferIds = allOffers
                        .Where(o => 
                        {
                            var normalizedTitle = o.Title != null ? NormalizeArabicText(o.Title.ToLower()) : "";
                            var normalizedDesc = o.Description != null ? NormalizeArabicText(o.Description.ToLower()) : "";
                            var normalizedCatAr = o.Category?.NameAr != null ? NormalizeArabicText(o.Category.NameAr.ToLower()) : "";
                            var normalizedCatEn = o.Category?.NameEn != null ? NormalizeArabicText(o.Category.NameEn.ToLower()) : "";
                            
                            return MatchesAnyToken(normalizedTitle) ||
                                   MatchesAnyToken(normalizedDesc) ||
                                   MatchesAnyToken(normalizedCatAr) ||
                                   MatchesAnyToken(normalizedCatEn) ||
                                   o.OfferCities.Any(oc => 
                                       MatchesAnyToken(NormalizeArabicText(oc.City.NameAr.ToLower())) || 
                                       MatchesAnyToken(NormalizeArabicText(oc.City.NameEn.ToLower()))) ||
                                   o.OfferGovernorates.Any(og => 
                                       MatchesAnyToken(NormalizeArabicText(og.Governorate.NameAr.ToLower())) || 
                                       MatchesAnyToken(NormalizeArabicText(og.Governorate.NameEn.ToLower())));
                        })
                        .Select(o => o.Id)
                        .Take(20)
                        .ToList();

                    // If offers are not explicitly tagged with location, try finding offers that have hubs in the requested location.
                    if (!similarOfferIds.Any() && queryTokens.Count > 0)
                    {
                        var governorates = await _context.Governorates
                            .AsNoTracking()
                            .Select(g => new { g.Id, g.NameAr, g.NameEn })
                            .ToListAsync();

                        var matchingGovernorateIds = governorates
                            .Where(g => MatchesAnyToken(NormalizeArabicText((g.NameAr ?? string.Empty).ToLower())) ||
                                        MatchesAnyToken(NormalizeArabicText((g.NameEn ?? string.Empty).ToLower())))
                            .Select(g => g.Id)
                            .ToList();

                        var cities = await _context.Cities
                            .AsNoTracking()
                            .Select(c => new { c.Id, c.NameAr, c.NameEn })
                            .ToListAsync();

                        var matchingCityIds = cities
                            .Where(c => MatchesAnyToken(NormalizeArabicText((c.NameAr ?? string.Empty).ToLower())) ||
                                        MatchesAnyToken(NormalizeArabicText((c.NameEn ?? string.Empty).ToLower())))
                            .Select(c => c.Id)
                            .ToList();

                        if (matchingGovernorateIds.Count > 0 || matchingCityIds.Count > 0)
                        {
                            similarOfferIds = await _context.DealHubs
                                .AsNoTracking()
                                .Where(h => !h.IsDeleted &&
                                            (matchingGovernorateIds.Contains(h.GovernorateId) ||
                                             (h.CityId.HasValue && matchingCityIds.Contains(h.CityId.Value))))
                                .Select(h => h.OfferId)
                                .Distinct()
                                .Take(20)
                                .ToListAsync();
                        }
                    }

                    // Final fallback: only return latest offers if query is very generic (no meaningful tokens)
                    if (!similarOfferIds.Any())
                    {
                        // If the query has meaningful content but nothing matched, don't return random offers
                        if (queryTokens.Count > 0 && queryTokens.Any(t => t.Length > 2))
                        {
                            _logger.LogInformation("No matches found for specific query, returning empty");
                            // Return empty - will be handled gracefully by the response generator
                        }
                        else
                        {
                            // Very generic query - show latest offers
                            similarOfferIds = await _context.Offers
                                .AsNoTracking()
                                .Where(o => !o.IsDeleted && o.Status == Domain.Enums.OfferStatus.Active)
                                .OrderByDescending(o => o.Id)
                                .Select(o => o.Id)
                                .Take(20)
                                .ToListAsync();
                        }
                    }
                    
                    _logger.LogInformation("Fallback search found {Count} offers", similarOfferIds.Count);
                }

                // Step 4: Query database for full offer details with hub metrics
                List<OfferSummary> offers = new();
                if (similarOfferIds.Any())
                {
                    var offersQuery = _context.Offers
                        .Where(o => similarOfferIds.Contains(o.Id) && !o.IsDeleted);
                    
                    // Filter by category if detected in query
                    if (requestedCategory != null)
                    {
                        offersQuery = offersQuery.Where(o => o.CategoryId == requestedCategory.Id);
                        _logger.LogInformation("Filtering by category: {CategoryId}", requestedCategory.Id);
                    }

                    var offersData = await offersQuery
                        .Include(o => o.Category)
                        .Include(o => o.OfferCities)
                            .ThenInclude(oc => oc.City)
                        .Select(o => new
                        {
                            Offer = o,
                            HubsCount = _context.DealHubs.Count(h => h.OfferId == o.Id && !h.IsDeleted),
                            ParticipantsCount = _context.DealHubs
                                .Where(h => h.OfferId == o.Id && !h.IsDeleted)
                                .SelectMany(h => h.Participants)
                                .Select(p => p.UserId)
                                .Distinct()
                                .Count()
                        })
                        .ToListAsync();

                    // Map to OfferSummary with hub activity and trending flag
                    foreach (var item in offersData)
                    {
                        var offer = item.Offer;
                        var firstCity = offer.OfferCities?.FirstOrDefault()?.City;
                        var cityName = firstCity != null ? (language == "ar" ? firstCity.NameAr : firstCity.NameEn) : "";

                        offers.Add(new OfferSummary
                        {
                            Id = offer.Id,
                            Title = offer.Title,
                            Price = offer.DiscountedPrice,
                            City = cityName,
                            ImageUrl = offer.ImageUrls?.Split(',').FirstOrDefault() ?? "",
                            ActiveHubsCount = item.HubsCount,
                            TotalParticipantsCount = item.ParticipantsCount,
                            IsTrending = item.ParticipantsCount >= 10 // Trending if 10+ participants
                        });
                    }

                    // Sort by trending (participants count) then by semantic similarity
                    offers = offers.OrderByDescending(o => o.TotalParticipantsCount).Take(10).ToList();
                }

                // Step 5: Generate statistics
                var statistics = await GenerateStatisticsAsync(similarOfferIds, language);

                // Step 6: Generate AI response
                var responseMessage = await GenerateResponseAsync(query, offers, statistics, intent, language);

                // Step 7: Generate suggestions
                var suggestions = GenerateSuggestions(intent, language);

                // Step 8: Save conversation to database
                var chatMessage = new ChatMessage
                {
                    UserId = userId,
                    SessionId = currentSessionId,
                    Message = query,
                    Response = responseMessage,
                    Language = language
                };
                await _unitOfWork.ChatMessages.AddAsync(chatMessage);
                await _unitOfWork.SaveChangesAsync();

                return new ChatbotResponse
                {
                    Message = responseMessage,
                    SessionId = currentSessionId,
                    Offers = offers,
                    Statistics = statistics,
                    Suggestions = suggestions
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error processing chatbot query: {Query}", query);

                var errorMessage = language == "ar"
                    ? "عذراً، حدث خطأ أثناء معالجة استفسارك. يرجى المحاولة مرة أخرى."
                    : "Sorry, an error occurred while processing your query. Please try again.";

                return new ChatbotResponse
                {
                    Message = errorMessage,
                    Offers = new List<OfferSummary>(),
                    Statistics = new ChatStatistics(),
                    Suggestions = new List<string>()
                };
            }
        }

        private async Task<string> DetectIntentAsync(string query, string language)
        {
            try
            {
                var systemPrompt = language == "ar"
                    ? "أنت مساعد ذكي لتحليل نية المستخدم. حدد نية المستخدم من الاستفسار التالي. الإجابات المحتملة: count (عدد العروض)، search (البحث عن عروض)، location (استفسار عن موقع)، general (استفسار عام). أجب بكلمة واحدة فقط."
                    : "You are an AI assistant for detecting user intent. Determine the user's intent from the following query. Possible intents: count (count offers), search (search for offers), location (location query), general (general query). Reply with one word only.";

                var fullPrompt = $"{systemPrompt}\n\nQuery: {query}\nIntent:";
                var intentText = (await GenerateTextAsync(fullPrompt)).Trim().ToLower();
                if (intentText.Contains("count")) return "count";
                if (intentText.Contains("search")) return "search";
                if (intentText.Contains("location")) return "location";
                return "general";
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error detecting intent, defaulting to 'search'");
                return "search";
            }
        }

        private async Task<string> GenerateResponseAsync(string query, List<OfferSummary> offers, ChatStatistics statistics, string intent, string language)
        {
            try
            {
                var offerCount = offers.Count;
                var citySummary = statistics.ByCity != null && statistics.ByCity.Any()
                    ? string.Join(", ", statistics.ByCity.Select(kv => $"{kv.Key}: {kv.Value}"))
                    : "";
                var governorateSummary = statistics.ByGovernorate != null && statistics.ByGovernorate.Any()
                    ? string.Join(", ", statistics.ByGovernorate.Select(kv => $"{kv.Key}: {kv.Value}"))
                    : "";

                string systemPrompt;
                if (language == "ar")
                {
                    systemPrompt = $@"أنت مساعد ذكي لمنصة DealHub التي تعرض عروض وخصومات.
المستخدم سأل: {query}
وجدنا {offerCount} عرض.
التوزيع حسب المدينة: {citySummary}
التوزيع حسب المحافظة: {governorateSummary}

أنشئ رد طبيعي ومفيد باللغة العربية. كن مختصراً ومباشراً. لا تذكر أرقام العروض بل اشرح النتائج بطريقة بشرية.";
                }
                else
                {
                    systemPrompt = $@"You are an AI assistant for DealHub, a platform that shows deals and discounts.
User asked: {query}
We found {offerCount} offers.
Distribution by city: {citySummary}
Distribution by governorate: {governorateSummary}

Generate a natural and helpful response in English. Be concise and direct. Don't mention offer IDs, explain results in a human way.";
                }

                var text = await GenerateTextAsync(systemPrompt);
                return string.IsNullOrWhiteSpace(text) ? GetFallbackResponse(offers, language) : text.Trim();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error generating AI response, using fallback");
                return GetFallbackResponse(offers, language);
            }
        }

        private string GetFallbackResponse(List<OfferSummary> offers, string language)
        {
            if (language == "ar")
            {
                return offers.Any()
                    ? $"وجدت {offers.Count} عرض يطابق بحثك. يمكنك استعراض العروض أدناه."
                    : "عذراً، لم أجد عروض تطابق بحثك. جرب كلمات بحث مختلفة.";
            }
            else
            {
                return offers.Any()
                    ? $"Found {offers.Count} offers matching your search. You can browse them below."
                    : "Sorry, I couldn't find any offers matching your search. Try different keywords.";
            }
        }

        private async Task<ChatStatistics> GenerateStatisticsAsync(List<int> offerIds, string language)
        {
            try
            {
                if (!offerIds.Any())
                    return new ChatStatistics();

                var offers = await _context.Offers
                    .Where(o => offerIds.Contains(o.Id) && !o.IsDeleted)
                    .Include(o => o.OfferCities)
                        .ThenInclude(oc => oc.City)
                    .Include(o => o.OfferGovernorates)
                        .ThenInclude(og => og.Governorate)
                    .ToListAsync();

                var byCity = new Dictionary<string, int>();
                var byGovernorate = new Dictionary<string, int>();

                foreach (var offer in offers)
                {
                    if (offer.OfferCities != null)
                    {
                        foreach (var offerCity in offer.OfferCities)
                        {
                            var cityName = language == "ar" ? offerCity.City.NameAr : offerCity.City.NameEn;
                            byCity[cityName] = byCity.GetValueOrDefault(cityName, 0) + 1;
                        }
                    }

                    if (offer.OfferGovernorates != null)
                    {
                        foreach (var offerGov in offer.OfferGovernorates)
                        {
                            var govName = language == "ar" ? offerGov.Governorate.NameAr : offerGov.Governorate.NameEn;
                            byGovernorate[govName] = byGovernorate.GetValueOrDefault(govName, 0) + 1;
                        }
                    }
                }

                return new ChatStatistics
                {
                    TotalCount = offers.Count,
                    ByCity = byCity,
                    ByGovernorate = byGovernorate
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error generating statistics");
                return new ChatStatistics();
            }
        }

        private List<string> GenerateSuggestions(string intent, string language)
        {
            if (language == "ar")
            {
                return intent switch
                {
                    "count" => new List<string> { "عروض المطاعم في القاهرة", "خصومات الملابس", "أحدث العروض" },
                    "search" => new List<string> { "عروض بخصم أكثر من 50%", "عروض الإلكترونيات", "عروض قريبة مني" },
                    "location" => new List<string> { "عروض في الإسكندرية", "عروض في المنصورة", "عروض في الجيزة" },
                    _ => new List<string> { "ما هي أحدث العروض؟", "عروض قريبة مني", "عروض المطاعم" }
                };
            }
            else
            {
                return intent switch
                {
                    "count" => new List<string> { "Restaurant offers in Cairo", "Clothing discounts", "Latest offers" },
                    "search" => new List<string> { "Offers with 50%+ discount", "Electronics offers", "Offers near me" },
                    "location" => new List<string> { "Offers in Alexandria", "Offers in Mansoura", "Offers in Giza" },
                    _ => new List<string> { "What are the latest offers?", "Offers near me", "Restaurant offers" }
                };
            }
        }

        private async Task<string> GenerateTextAsync(string prompt)
        {
            // Prefer the router Chat Completions API when we can infer a model id from config.
            var modelId = TryExtractModelId(_hfTextUrl);
            if (!string.IsNullOrWhiteSpace(modelId))
            {
                var endpoint = _hfTextUrl.Contains("/v1/chat/completions", StringComparison.OrdinalIgnoreCase)
                    ? _hfTextUrl
                    : "https://router.huggingface.co/v1/chat/completions";

                var payload = new
                {
                    model = modelId,
                    messages = new[] { new { role = "user", content = prompt } },
                    stream = false,
                    max_tokens = 256,
                    temperature = 0.2
                };

                using var response = await _hfClient.PostAsJsonAsync(endpoint, payload);
                if (!response.IsSuccessStatusCode)
                {
                    var body = await response.Content.ReadAsStringAsync();
                    _logger.LogWarning(
                        "HF chat completion failed. Status={StatusCode}, Endpoint={Endpoint}, Body={Body}",
                        (int)response.StatusCode,
                        endpoint,
                        body);
                    return string.Empty;
                }

                await using var stream = await response.Content.ReadAsStreamAsync();
                using var doc = await JsonDocument.ParseAsync(stream);
                if (doc.RootElement.ValueKind == JsonValueKind.Object
                    && doc.RootElement.TryGetProperty("choices", out var choices)
                    && choices.ValueKind == JsonValueKind.Array
                    && choices.GetArrayLength() > 0
                    && choices[0].TryGetProperty("message", out var msg)
                    && msg.ValueKind == JsonValueKind.Object
                    && msg.TryGetProperty("content", out var content)
                    && content.ValueKind == JsonValueKind.String)
                {
                    return content.GetString() ?? string.Empty;
                }

                return string.Empty;
            }

            // Legacy/compatibility path (Serverless Inference API / older endpoints)
            var legacyPayload = new { inputs = prompt, options = new { wait_for_model = true } };
            using var legacyResponse = await _hfClient.PostAsJsonAsync(_hfTextUrl, legacyPayload);
            legacyResponse.EnsureSuccessStatusCode();

            await using var legacyStream = await legacyResponse.Content.ReadAsStreamAsync();
            using var legacyDoc = await JsonDocument.ParseAsync(legacyStream);

            // HF text generation may return array of objects with generated_text
            if (legacyDoc.RootElement.ValueKind == JsonValueKind.Array && legacyDoc.RootElement.GetArrayLength() > 0)
            {
                var first = legacyDoc.RootElement[0];
                if (first.TryGetProperty("generated_text", out var gt))
                {
                    return gt.GetString() ?? string.Empty;
                }
                if (first.ValueKind == JsonValueKind.String)
                {
                    return first.GetString() ?? string.Empty;
                }
            }

            // Some models return plain string
            if (legacyDoc.RootElement.ValueKind == JsonValueKind.String)
            {
                return legacyDoc.RootElement.GetString() ?? string.Empty;
            }

            return string.Empty;
        }

        private static string? TryExtractModelId(string configuredValue)
        {
            if (string.IsNullOrWhiteSpace(configuredValue))
            {
                return null;
            }

            if (!Uri.TryCreate(configuredValue, UriKind.Absolute, out var uri))
            {
                // Likely already a model id
                return configuredValue.Trim().Trim('/');
            }

            var path = uri.AbsolutePath.Trim('/');
            var marker = "models/";
            var idx = path.IndexOf(marker, StringComparison.OrdinalIgnoreCase);
            if (idx >= 0)
            {
                return path[(idx + marker.Length)..];
            }

            // Not a model URL (could be /v1/chat/completions)
            return null;
        }

        public async Task<List<ChatMessage>> GetConversationHistoryAsync(int userId, string? sessionId = null, int page = 1, int pageSize = 10)
        {
            try
            {
                var allMessages = await _unitOfWork.ChatMessages.GetAllAsync();
                var query = allMessages.Where(m => m.UserId == userId && !m.IsDeleted);
                
                // Filter by session if provided
                if (!string.IsNullOrEmpty(sessionId))
                {
                    query = query.Where(m => m.SessionId == sessionId);
                }
                
                return query
                    .OrderByDescending(m => m.CreatedAt)
                    .Skip((page - 1) * pageSize)
                    .Take(pageSize)
                    .ToList();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error fetching conversation history for user {UserId}, session {SessionId}", userId, sessionId);
                return new List<ChatMessage>();
            }
        }

        public Task<string> GetWelcomeMessageAsync(string language = "ar")
        {
            var welcomeMessage = language == "ar"
                ? "مرحباً! أنا هنا لمساعدتك في العثور على أفضل العروض في منطقتك. 🎉\n\n" +
                  "يمكنني مساعدتك في:\n" +
                  "• البحث عن عروض حسب الموقع (المدينة/المحافظة) 📍\n" +
                  "• العروض الرائجة مع مجتمعات نشطة 🔥\n" +
                  "• منتجات أو فئات معينة 🎯\n" +
                  "• توصيات مخصصة بناءً على اهتماماتك ✨\n\n" +
                  "اسألني أي سؤال عن عروضنا وسأساعدك في العثور على الأفضل!"
                : "Hello! I'm here to help you find the best offers in your area. 🎉\n\n" +
                  "I can help you with:\n" +
                  "• Search for offers by location (city/governorate) 📍\n" +
                  "• Trending offers with active communities 🔥\n" +
                  "• Specific products or categories 🎯\n" +
                  "• Personalized recommendations based on your interests ✨\n\n" +
                  "Ask me anything about our offers and I'll help you find the best deals!";

            return Task.FromResult(welcomeMessage);
        }

        /// <summary>
        /// Normalize Arabic text for better matching:
        /// - Remove "ال" (the definite article)
        /// - Remove diacritics (َ ً ُ ٌ ِ ٍ ْ ّ)
        /// - Remove stop words and punctuation
        /// - Normalize variations: أ إ آ → ا, ة → ه, ى → ي
        /// </summary>
        private string NormalizeArabicText(string text)
        {
            if (string.IsNullOrEmpty(text))
                return text;

            // Remove common Arabic diacritics
            var diacritics = new[] { '\u064B', '\u064C', '\u064D', '\u064E', '\u064F', '\u0650', '\u0651', '\u0652' };
            foreach (var diacritic in diacritics)
            {
                text = text.Replace(diacritic.ToString(), "");
            }

            // Normalize Arabic letter variations
            text = text.Replace('أ', 'ا')
                       .Replace('إ', 'ا')
                       .Replace('آ', 'ا')
                       .Replace('ة', 'ه')
                       .Replace('ى', 'ي');

            // Remove punctuation
            text = text.Replace("؟", " ")
                       .Replace("!", " ")
                       .Replace(".", " ")
                       .Replace(",", " ")
                       .Replace("،", " ")
                       .Replace(":", " ")
                       .Replace("؛", " ");

            // Tokenize, remove stop words, and remove "ال" prefix
            var stopWords = new HashSet<string>(StringComparer.Ordinal)
            {
                "في", "من", "الى", "إلى", "على", "عن", "ان", "إن", "أن", "كان", "لكن", "هل",
                "ف", "و", "ب", "ل", "ك",
                "عروض", "عرض"
            };

            var words = text.Split(' ', StringSplitOptions.RemoveEmptyEntries);
            var cleanedWords = new List<string>(words.Length);

            foreach (var rawWord in words)
            {
                var word = rawWord.Trim();
                if (word.Length == 0)
                    continue;

                if (word.StartsWith("ال") && word.Length > 2)
                    word = word.Substring(2);

                if (word.Length == 0)
                    continue;

                if (stopWords.Contains(word))
                    continue;

                if (word.Length == 1)
                    continue;

                cleanedWords.Add(word);
            }

            return string.Join(" ", cleanedWords).Trim();
        }

        private bool IsGreeting(string query)
        {
            var lowerQuery = query.ToLower().Trim();
            var greetings = new[] 
            { 
                "السلام عليكم", "سلام عليكم", "سلام", "أهلا", "مرحبا", "مرحباً", "هاي", "هلا",
                "hello", "hi", "hey", "greetings", "good morning", "good evening", "good afternoon"
            };
            return greetings.Any(g => lowerQuery.Contains(g));
        }

        private string GetGreetingResponse(string query, string language)
        {
            var lowerQuery = query.ToLower().Trim();
            
            if (language == "ar")
            {
                if (lowerQuery.Contains("السلام عليكم"))
                    return "وعليكم السلام ورحمة الله وبركاته! كيف يمكنني مساعدتك اليوم؟ 😊";
                
                return "أهلاً بك! كيف يمكنني مساعدتك اليوم؟ 😊";
            }
            else
            {
                return "Hello! How can I help you today? 😊";
            }
        }

        private async Task<Category?> ExtractCategoryFromQueryAsync(string query, string language)
        {
            try
            {
                var normalizedQuery = NormalizeArabicText(query.ToLower());
                
                // Common category keywords in Arabic and English
                var categoryKeywords = new Dictionary<string, string[]>
                {
                    ["restaurants"] = new[] { "مطاعم", "مطعم", "restaurant", "restaurants", "food", "طعام", "أكل" },
                    ["electronics"] = new[] { "الكترونيات", "لابتوب", "كمبيوتر", "موبايل", "تليفون", "electronics", "laptop", "computer", "mobile", "phone" },
                    ["fashion"] = new[] { "ملابس", "أزياء", "فاشون", "clothes", "fashion", "shirt", "تيشيرت", "بنطلون" },
                    ["beauty"] = new[] { "تجميل", "مكياج", "عطور", "beauty", "cosmetics", "perfume" },
                    ["sports"] = new[] { "رياضة", "جيم", "fitness", "sports", "gym" },
                    ["books"] = new[] { "كتب", "كتاب", "books", "book", "قراءة" },
                    ["toys"] = new[] { "ألعاب", "لعبة", "toys", "toy", "games" },
                    ["automotive"] = new[] { "سيارات", "سيارة", "automotive", "car", "cars" }
                };

                // Get all categories from database
                var allCategories = await _context.Categories
                    .AsNoTracking()
                    .ToListAsync();

                // Try to match by keyword first (more reliable)
                foreach (var kvp in categoryKeywords)
                {
                    if (kvp.Value.Any(keyword => normalizedQuery.Contains(NormalizeArabicText(keyword.ToLower()))))
                    {
                        var matchedCategory = allCategories.FirstOrDefault(c => 
                            kvp.Value.Any(keyword => 
                                (NormalizeArabicText(c.NameAr?.ToLower() ?? "").Contains(NormalizeArabicText(keyword.ToLower()))) ||
                                (c.NameEn?.ToLower().Contains(keyword.ToLower()) ?? false)));
                        
                        if (matchedCategory != null)
                        {
                            return matchedCategory;
                        }
                    }
                }

                // Fallback: try direct category name match
                foreach (var category in allCategories)
                {
                    var normalizedCatAr = NormalizeArabicText(category.NameAr?.ToLower() ?? "");
                    var normalizedCatEn = category.NameEn?.ToLower() ?? "";

                    if ((!string.IsNullOrEmpty(normalizedCatAr) && normalizedQuery.Contains(normalizedCatAr)) ||
                        (!string.IsNullOrEmpty(normalizedCatEn) && normalizedQuery.Contains(normalizedCatEn)))
                    {
                        return category;
                    }
                }

                return null;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error extracting category from query");
                return null;
            }
        }
    }
}
