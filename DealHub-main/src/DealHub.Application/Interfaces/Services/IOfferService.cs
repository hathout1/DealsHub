using DealHub.Application.Dtos.Common;
using DealHub.Application.Dtos.Requests.Offers;
using DealHub.Application.Dtos.Responses.Offers;
using System.Threading.Tasks;

namespace DealHub.Application.Interfaces.Services
{
    public interface IOfferService
    {
        /// <summary>
        /// Creates a new offer
        /// </summary>
        Task<OfferDetailsDto> CreateOfferAsync(int userId, CreateOfferDto request);

        /// <summary>
        /// Updates an existing offer
        /// </summary>
        Task<OfferDetailsDto> UpdateOfferAsync(int userId, int offerId, UpdateOfferDto request);

        /// <summary>
        /// Soft deletes an offer
        /// </summary>
        Task<bool> DeleteOfferAsync(int userId, int offerId);

        /// <summary>
        /// Gets a specific offer with details
        /// </summary>
        Task<OfferDetailsDto> GetOfferByIdAsync(int offerId);

        /// <summary>
        /// Gets offers with filtering and pagination
        /// </summary>
        Task<PaginatedResult<OfferDto>> GetOffersAsync(OfferFilterDto filter);

        /// <summary>
        /// Gets offers created by a user
        /// </summary>
        Task<ICollection<OfferDto>> GetUserOffersAsync(int userId);

        /// <summary>
        /// Searches offers by title or description
        /// </summary>
        Task<ICollection<OfferDto>> SearchOffersAsync(string searchTerm);

        /// <summary>
        /// Gets offers by category
        /// </summary>
        Task<PaginatedResult<OfferDto>> GetOffersByCategoryAsync(int categoryId, int pageNumber, int pageSize);

        /// <summary>
        /// Gets offers by governorate
        /// </summary>
        Task<PaginatedResult<OfferDto>> GetOffersByGovernorateAsync(int governorateId, int pageNumber, int pageSize);
    }
}
