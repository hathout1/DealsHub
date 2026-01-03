namespace DealHub.Application.Services.VectorDb;

public interface IVectorDbService
{
    Task InitializeAsync();
    Task IndexOffersAsync();
    Task<List<int>> SearchSimilarOfferIdsAsync(string query, int limit = 10);
    Task AddOfferToIndexAsync(int offerId);
    Task DeleteOfferFromIndexAsync(int offerId);
}
