using Microsoft.AspNetCore.Mvc;
using DealHub.Domain.Entities;
using DealHub.Domain.Common;

namespace DealHub.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class GovernoratesController : ControllerBase
    {
        private readonly IGenericRepository<Governorate> _governorateRepository;
        private readonly IGenericRepository<City> _cityRepository;

        public GovernoratesController(
            IGenericRepository<Governorate> governorateRepository,
            IGenericRepository<City> cityRepository)
        {
            _governorateRepository = governorateRepository;
            _cityRepository = cityRepository;
        }

        /// <summary>
        /// Get all Egyptian governorates
        /// </summary>
        /// <returns>List of all governorates with their details</returns>
        [HttpGet]
        public async Task<ActionResult<IEnumerable<object>>> GetAll()
        {
            var governorates = await _governorateRepository.GetAllAsync();
            var dtos = governorates
                .OrderBy(g => g.Id)
                .Select(g => new
                {
                    g.Id,
                    g.NameEn,
                    g.NameAr,
                    g.Code
                })
                .ToList();

            return Ok(dtos);
        }

        /// <summary>
        /// Get a specific governorate by ID
        /// </summary>
        /// <param name="id">Governorate ID</param>
        /// <returns>Governorate details</returns>
        [HttpGet("{id}")]
        public async Task<ActionResult<object>> GetById(int id)
        {
            var governorate = await _governorateRepository.GetByIdAsync(id);
            if (governorate == null)
                return NotFound(new { message = $"Governorate with ID {id} not found" });

            return Ok(new
            {
                governorate.Id,
                governorate.NameEn,
                governorate.NameAr,
                governorate.Code
            });
        }

        /// <summary>
        /// Get all cities in a specific governorate
        /// </summary>
        /// <param name="governorateId">Governorate ID</param>
        /// <returns>List of cities in the governorate</returns>
        [HttpGet("{governorateId}/cities")]
        public async Task<ActionResult<IEnumerable<object>>> GetCities(int governorateId)
        {
            // Verify governorate exists
            var governorate = await _governorateRepository.GetByIdAsync(governorateId);
            if (governorate == null)
                return NotFound(new { message = $"Governorate with ID {governorateId} not found" });

            // Get cities for this governorate
            var cities = await _cityRepository.GetAllAsync();
            var citiesInGov = cities
                .Where(c => c.GovernorateId == governorateId)
                .OrderBy(c => c.Id)
                .Select(c => new
                {
                    c.Id,
                    c.NameEn,
                    c.NameAr,
                    c.GovernorateId
                })
                .ToList();

            return Ok(citiesInGov);
        }

        /// <summary>
        /// Get a specific city by ID
        /// </summary>
        /// <param name="id">City ID</param>
        /// <returns>City details</returns>
        [HttpGet("city/{id}")]
        public async Task<ActionResult<object>> GetCityById(int id)
        {
            var cities = await _cityRepository.GetAllAsync();
            var city = cities.FirstOrDefault(c => c.Id == id);

            if (city == null)
                return NotFound(new { message = $"City with ID {id} not found" });

            return Ok(new
            {
                city.Id,
                city.NameEn,
                city.NameAr,
                city.GovernorateId
            });
        }

        /// <summary>
        /// Search governorates by name (English or Arabic)
        /// </summary>
        /// <param name="searchTerm">Search term</param>
        /// <returns>Matching governorates</returns>
        [HttpGet("search/{searchTerm}")]
        public async Task<ActionResult<IEnumerable<object>>> Search(string searchTerm)
        {
            if (string.IsNullOrWhiteSpace(searchTerm))
                return BadRequest(new { message = "Search term cannot be empty" });

            var governorates = await _governorateRepository.GetAllAsync();
            var results = governorates
                .Where(g => (g.NameEn ?? "").Contains(searchTerm, StringComparison.OrdinalIgnoreCase) ||
                           (g.NameAr ?? "").Contains(searchTerm, StringComparison.OrdinalIgnoreCase) ||
                           (g.Code ?? "").Contains(searchTerm, StringComparison.OrdinalIgnoreCase))
                .Select(g => new
                {
                    g.Id,
                    g.NameEn,
                    g.NameAr,
                    g.Code
                })
                .ToList();

            return Ok(results);
        }
    }
}
