using DealHub.Application.Services.VectorDb;
using DealHub.Domain.Entities;
using DealHub.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;

namespace DealHub.Infrastructure.Services.VectorDb
{
    public class ChromaDbService : IVectorDbService
    {
        private readonly ApplicationDbContext _context;
        private readonly IConfiguration _configuration;
        private readonly ILogger<ChromaDbService> _logger;
        private readonly HttpClient _supabaseClient;
        private readonly HttpClient _hfClient;
        private readonly string _supabaseUrl;
        private readonly string _supabaseKey;
        private readonly string _matchFunction;
        private readonly string _hfEmbeddingUrl;
        private readonly string _hfApiKey;

        public ChromaDbService(
            ApplicationDbContext context,
            IConfiguration configuration,
            ILogger<ChromaDbService> logger)
        {
            _context = context;
            _configuration = configuration;
            _logger = logger;

            _supabaseUrl = _configuration["Supabase:Url"] ?? throw new InvalidOperationException("Supabase:Url not set");
            _supabaseKey = _configuration["Supabase:ServiceRoleKey"] ?? throw new InvalidOperationException("Supabase:ServiceRoleKey not set");
            _matchFunction = _configuration["Supabase:MatchFunction"] ?? "match_offers";
            _hfEmbeddingUrl = _configuration["HuggingFace:EmbeddingApiUrl"] ?? throw new InvalidOperationException("HuggingFace:EmbeddingApiUrl not set");
            _hfApiKey = _configuration["HuggingFace:ApiKey"] ?? throw new InvalidOperationException("HuggingFace:ApiKey not set");

            _supabaseClient = new HttpClient
            {
                BaseAddress = new Uri(_supabaseUrl)
            };
            _supabaseClient.DefaultRequestHeaders.Add("apikey", _supabaseKey);
            _supabaseClient.DefaultRequestHeaders.Add("Authorization", $"Bearer {_supabaseKey}");

            _hfClient = new HttpClient();
            _hfClient.DefaultRequestHeaders.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", _hfApiKey);
        }

        public Task InitializeAsync()
        {
            // Supabase table and function should already exist
            _logger.LogInformation("Vector DB service initialized");
            return Task.CompletedTask;
        }

        public async Task IndexOffersAsync()
        {
            try
            {
                _logger.LogInformation("Starting offer indexing...");

                // Fail fast if embedding generation is misconfigured (e.g., invalid HF token).
                var probe = await GetEmbeddingAsync("healthcheck");
                if (probe == null || probe.Length == 0)
                {
                    throw new InvalidOperationException(
                        "Embedding provider is not available (no embedding returned). " +
                        "Verify Hugging Face token and endpoint configuration.");
                }

                var offers = await _context.Offers
                    .Where(o => !o.IsDeleted)
                    .Include(o => o.Category)
                    .Include(o => o.OfferCities)
                        .ThenInclude(oc => oc.City)
                    .Include(o => o.OfferGovernorates)
                        .ThenInclude(og => og.Governorate)
                    .ToListAsync();

                _logger.LogInformation("Found {Count} offers to index", offers.Count);

                var batchSize = 10;
                for (int i = 0; i < offers.Count; i += batchSize)
                {
                    var batch = offers.Skip(i).Take(batchSize).ToList();
                    var embeddings = new List<object>();

                    foreach (var offer in batch)
                    {
                        try
                        {
                            var searchableText = BuildSearchableText(offer);
                            var embedding = await GetEmbeddingAsync(searchableText);

                            if (embedding == null || embedding.Length == 0)
                            {
                                _logger.LogWarning("Empty embedding for offer {OfferId}", offer.Id);
                                continue;
                            }

                            _logger.LogInformation("Offer {OfferId} embedding length: {Length}", offer.Id, embedding.Length);

                            var metadata = new
                            {
                                title = offer.Title ?? "",
                                description = offer.Description ?? "",
                                category = offer.Category?.NameAr ?? "",
                                cities = offer.OfferCities?.Select(oc => oc.City.NameAr).ToArray() ?? Array.Empty<string>(),
                                governorates = offer.OfferGovernorates?.Select(og => og.Governorate.NameAr).ToArray() ?? Array.Empty<string>()
                            };

                            embeddings.Add(new
                            {
                                offer_id = offer.Id,
                                embedding = embedding,
                                metadata = metadata
                            });
                        }
                        catch (Exception ex)
                        {
                            _logger.LogError(ex, "Error embedding offer {OfferId}", offer.Id);
                        }
                    }

                    if (embeddings.Any())
                    {
                        await UpsertEmbeddingsAsync(embeddings);
                        _logger.LogInformation("Indexed batch {BatchNum} ({Count} offers)", i / batchSize + 1, embeddings.Count);
                    }
                }

                _logger.LogInformation("Offer indexing completed successfully");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error during offer indexing");
                throw;
            }
        }

        public async Task<List<int>> SearchSimilarOfferIdsAsync(string query, int limit = 10)
        {
            try
            {
                _logger.LogInformation("Searching for similar offers: {Query}, limit: {Limit}", query, limit);

                var queryEmbedding = await GetEmbeddingAsync(query);
                if (queryEmbedding == null || queryEmbedding.Length == 0)
                {
                    _logger.LogWarning("Empty embedding for query, returning empty results");
                    return new List<int>();
                }

                _logger.LogInformation("Query embedding length: {Length}", queryEmbedding.Length);

                var payload = new
                {
                    query_embedding = queryEmbedding,
                    match_threshold = 0.5,  // Increased threshold for more relevant results (was 0.3)
                    match_count = limit  // Fixed: was limit_count, should be match_count
                };

                var response = await _supabaseClient.PostAsJsonAsync($"/rest/v1/rpc/{_matchFunction}", payload);
                
                if (!response.IsSuccessStatusCode)
                {
                    var errorBody = await response.Content.ReadAsStringAsync();
                    _logger.LogError("Supabase match_offers failed: Status={Status}, Body={Body}", 
                        response.StatusCode, errorBody);
                    return new List<int>();
                }
                
                response.EnsureSuccessStatusCode();

                await using var stream = await response.Content.ReadAsStreamAsync();
                var results = await JsonSerializer.DeserializeAsync<List<MatchResult>>(stream);

                if (results == null || !results.Any())
                {
                    _logger.LogInformation("No similar offers found");
                    return new List<int>();
                }

                var offerIds = results.Select(r => r.id).ToList();
                _logger.LogInformation("Found {Count} similar offers", offerIds.Count);

                return offerIds;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error searching for similar offers");
                return new List<int>();
            }
        }

        public async Task AddOfferToIndexAsync(int offerId)
        {
            try
            {
                var offer = await _context.Offers
                    .Where(o => o.Id == offerId && !o.IsDeleted)
                    .Include(o => o.Category)
                    .Include(o => o.OfferCities)
                        .ThenInclude(oc => oc.City)
                    .Include(o => o.OfferGovernorates)
                        .ThenInclude(og => og.Governorate)
                    .FirstOrDefaultAsync();

                if (offer == null)
                {
                    _logger.LogWarning("Offer {OfferId} not found", offerId);
                    return;
                }

                var searchableText = BuildSearchableText(offer);
                var embedding = await GetEmbeddingAsync(searchableText);

                if (embedding == null || embedding.Length == 0)
                {
                    _logger.LogWarning("Empty embedding for offer {OfferId}", offerId);
                    return;
                }

                var metadata = new
                {
                    title = offer.Title ?? "",
                    description = offer.Description ?? "",
                    category = offer.Category?.NameAr ?? "",
                    cities = offer.OfferCities?.Select(oc => oc.City.NameAr).ToArray() ?? Array.Empty<string>(),
                    governorates = offer.OfferGovernorates?.Select(og => og.Governorate.NameAr).ToArray() ?? Array.Empty<string>()
                };

                await UpsertEmbeddingsAsync(new List<object>
                {
                    new
                    {
                        offer_id = offerId,
                        embedding = embedding,
                        metadata = metadata
                    }
                });

                _logger.LogInformation("Added offer {OfferId} to index", offerId);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error adding offer {OfferId} to index", offerId);
            }
        }

        public async Task DeleteOfferFromIndexAsync(int offerId)
        {
            try
            {
                var response = await _supabaseClient.DeleteAsync($"/rest/v1/offer_embeddings?offer_id=eq.{offerId}");
                response.EnsureSuccessStatusCode();
                _logger.LogInformation("Deleted offer {OfferId} from index", offerId);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deleting offer {OfferId} from index", offerId);
            }
        }

        private async Task<float[]?> GetEmbeddingAsync(string text)
        {
            try
            {
                // Use HF router feature-extraction pipeline endpoint (confirmed working).
                var endpoint = BuildHuggingFaceFeatureExtractionEndpoint(_hfEmbeddingUrl);
                var payload = new { inputs = text };

                using var response = await _hfClient.PostAsJsonAsync(endpoint, payload);
                if (!response.IsSuccessStatusCode)
                {
                    var body = await response.Content.ReadAsStringAsync();
                    _logger.LogError(
                        "HF embeddings API returned {StatusCode}. Endpoint={Endpoint}, Body={Body}",
                        (int)response.StatusCode,
                        endpoint,
                        body);
                    return null;
                }

                await using var stream = await response.Content.ReadAsStreamAsync();
                var result = await JsonSerializer.DeserializeAsync<JsonElement>(stream);

                // Possible response shapes:
                // - [d] : single embedding
                // - [[d]] : single embedding wrapped
                // - [[token][token]..] : token embeddings; mean-pool to [d]
                // - { embedding: [d] }
                if (result.ValueKind == JsonValueKind.Object && result.TryGetProperty("embedding", out var embeddingProp))
                {
                    return ReadFloatVector(embeddingProp);
                }

                if (result.ValueKind != JsonValueKind.Array || result.GetArrayLength() == 0)
                {
                    _logger.LogWarning("Unexpected HF embedding response kind: {Kind}", result.ValueKind);
                    return null;
                }

                var first = result[0];
                if (first.ValueKind == JsonValueKind.Number)
                {
                    return ReadFloatVector(result);
                }

                if (first.ValueKind == JsonValueKind.Array)
                {
                    // [[d]]
                    if (result.GetArrayLength() == 1 && first.GetArrayLength() > 0 && first[0].ValueKind == JsonValueKind.Number)
                    {
                        return ReadFloatVector(first);
                    }

                    // [[token][token]..] => mean pool
                    return MeanPool2D(result);
                }

                _logger.LogWarning("Unexpected embedding format from HF API");
                return null;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting embedding from HF API");
                return null;
            }
        }

        private static string BuildHuggingFaceFeatureExtractionEndpoint(string configuredValue)
        {
            // Accept:
            // - Full HF router feature-extraction URL
            // - Model ID → build correct router URL
            // - Old api-inference or router/models/... URLs → extract model ID and rebuild
            if (configuredValue.Contains("/hf-inference/models/", StringComparison.OrdinalIgnoreCase)
                && configuredValue.Contains("/pipeline/feature-extraction", StringComparison.OrdinalIgnoreCase))
            {
                return configuredValue; // already correct
            }

            var modelId = ExtractModelId(configuredValue);
            return $"https://router.huggingface.co/hf-inference/models/{modelId}/pipeline/feature-extraction";
        }

        private static string ExtractModelId(string configuredValue)
        {
            if (string.IsNullOrWhiteSpace(configuredValue))
            {
                throw new InvalidOperationException("HuggingFace model id/URL is empty");
            }

            if (Uri.TryCreate(configuredValue, UriKind.Absolute, out var uri))
            {
                var path = uri.AbsolutePath.Trim('/');

                // /models/{org}/{model}
                var modelsMarker = "models/";
                var idxModels = path.IndexOf(modelsMarker, StringComparison.OrdinalIgnoreCase);
                if (idxModels >= 0)
                {
                    return path[(idxModels + modelsMarker.Length)..];
                }

                // /pipeline/feature-extraction/{org}/{model}
                var feMarker = "pipeline/feature-extraction/";
                var idxFe = path.IndexOf(feMarker, StringComparison.OrdinalIgnoreCase);
                if (idxFe >= 0)
                {
                    return path[(idxFe + feMarker.Length)..];
                }

                // Fallback: last two segments if possible
                var segments = path.Split('/', StringSplitOptions.RemoveEmptyEntries);
                if (segments.Length >= 2)
                {
                    return $"{segments[^2]}/{segments[^1]}";
                }

                throw new InvalidOperationException($"Cannot extract model id from URL: {configuredValue}");
            }

            // Assume already a model id
            return configuredValue.Trim().Trim('/');
        }

        private static float[]? ReadFloatVector(JsonElement array)
        {
            if (array.ValueKind != JsonValueKind.Array)
            {
                return null;
            }

            var embedding = new float[array.GetArrayLength()];
            for (int i = 0; i < embedding.Length; i++)
            {
                if (array[i].ValueKind != JsonValueKind.Number)
                {
                    return null;
                }
                embedding[i] = array[i].GetSingle();
            }
            return embedding;
        }

        private static float[]? MeanPool2D(JsonElement matrix)
        {
            if (matrix.ValueKind != JsonValueKind.Array || matrix.GetArrayLength() == 0)
            {
                return null;
            }

            var firstRow = matrix[0];
            if (firstRow.ValueKind != JsonValueKind.Array || firstRow.GetArrayLength() == 0)
            {
                return null;
            }

            var dims = firstRow.GetArrayLength();
            var sum = new double[dims];
            var rowCount = 0;

            foreach (var row in matrix.EnumerateArray())
            {
                if (row.ValueKind != JsonValueKind.Array || row.GetArrayLength() != dims)
                {
                    return null;
                }

                for (int j = 0; j < dims; j++)
                {
                    if (row[j].ValueKind != JsonValueKind.Number)
                    {
                        return null;
                    }
                    sum[j] += row[j].GetDouble();
                }
                rowCount++;
            }

            if (rowCount == 0)
            {
                return null;
            }

            var embedding = new float[dims];
            for (int j = 0; j < dims; j++)
            {
                embedding[j] = (float)(sum[j] / rowCount);
            }
            return embedding;
        }

        private async Task UpsertEmbeddingsAsync(List<object> embeddings)
        {
            try
            {
                var jsonPayload = JsonSerializer.Serialize(embeddings);
                
                // Log first 500 chars of payload for debugging
                var preview = jsonPayload.Length > 500 ? jsonPayload.Substring(0, 500) + "..." : jsonPayload;
                _logger.LogInformation("Upserting {Count} embeddings to Supabase. Payload preview: {Preview}", 
                    embeddings.Count, preview);
                
                // Verify embedding dimensions
                foreach (var item in embeddings)
                {
                    var props = item.GetType().GetProperties();
                    var embeddingProp = props.FirstOrDefault(p => p.Name == "embedding");
                    if (embeddingProp != null)
                    {
                        var embeddingValue = embeddingProp.GetValue(item) as float[];
                        _logger.LogInformation("Embedding dimension: {Dimension}", embeddingValue?.Length ?? 0);
                    }
                }

                // Use on_conflict so PostgREST can merge duplicates deterministically.
                var request = new HttpRequestMessage(HttpMethod.Post, "/rest/v1/offer_embeddings?on_conflict=offer_id");
                request.Headers.Add("Prefer", "resolution=merge-duplicates");
                request.Content = new StringContent(jsonPayload, Encoding.UTF8, "application/json");

                var response = await _supabaseClient.SendAsync(request);
                var responseBody = await response.Content.ReadAsStringAsync();
                
                if (!response.IsSuccessStatusCode)
                {
                    _logger.LogError("Supabase upsert failed: Status={Status}, Body={Body}", 
                        response.StatusCode, responseBody);
                }
                
                response.EnsureSuccessStatusCode();
                _logger.LogInformation("Successfully upserted embeddings. Response: {Response}", responseBody);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error upserting embeddings to Supabase");
                throw;
            }
        }

        private string BuildSearchableText(Offer offer)
        {
            var parts = new List<string>();

            if (!string.IsNullOrWhiteSpace(offer.Title))
                parts.Add(offer.Title);
            if (!string.IsNullOrWhiteSpace(offer.Description))
                parts.Add(offer.Description);
            if (offer.Category != null && !string.IsNullOrWhiteSpace(offer.Category.NameAr))
                parts.Add(offer.Category.NameAr);
            if (offer.OfferCities != null)
                parts.AddRange(offer.OfferCities.Select(oc => oc.City.NameAr).Where(n => !string.IsNullOrWhiteSpace(n)));
            if (offer.OfferGovernorates != null)
                parts.AddRange(offer.OfferGovernorates.Select(og => og.Governorate.NameAr).Where(n => !string.IsNullOrWhiteSpace(n)));

            return string.Join(" ", parts);
        }

        private class MatchResult
        {
            public int id { get; set; }  // Fixed: function returns 'id' not 'offer_id'
            public float similarity { get; set; }
        }
    }
}
