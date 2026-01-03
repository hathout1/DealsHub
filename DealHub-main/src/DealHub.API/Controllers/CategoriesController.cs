using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MediatR;
using DealHub.Application.Queries.Categories;
using DealHub.Application.Dtos.Responses.Categories;
using DealHub.Application.DTOs.Requests.Categories;
using DealHub.Application.Commands.Categories;

namespace DealHub.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CategoriesController : ControllerBase
    {
        private readonly IMediator _mediator;

        public CategoriesController(IMediator mediator)
        {
            _mediator = mediator;
        }

        /// <summary>
        /// Get all categories with offers count
        /// </summary>
        [HttpGet("list")]
        [AllowAnonymous]
        public async Task<ActionResult<List<CategoryDto>>> GetCategories()
        {
            var query = new GetCategoriesQuery();
            var categories = await _mediator.Send(query);
            return Ok(categories);
        }

        /// <summary>
        /// [ADMIN] Create a new category
        /// </summary>
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<CategoryDto>> CreateCategory([FromBody] CreateCategoryDto dto)
        {
            var command = new CreateCategoryCommand
            {
                NameEn = dto.NameEn,
                NameAr = dto.NameAr,
                IconUrl = dto.IconUrl,
                IsActive = dto.IsActive
            };

            var result = await _mediator.Send(command);
            return CreatedAtAction(nameof(GetCategories), new { id = result.Id }, result);
        }

        /// <summary>
        /// [ADMIN] Update an existing category
        /// </summary>
        [HttpPut("{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<CategoryDto>> UpdateCategory(int id, [FromBody] UpdateCategoryDto dto)
        {
            try
            {
                var command = new UpdateCategoryCommand
                {
                    CategoryId = id,
                    NameEn = dto.NameEn,
                    NameAr = dto.NameAr,
                    IconUrl = dto.IconUrl,
                    IsActive = dto.IsActive
                };

                var result = await _mediator.Send(command);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        /// <summary>
        /// [ADMIN] Delete (deactivate) a category. Cannot delete if has active offers.
        /// </summary>
        [HttpDelete("{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteCategory(int id)
        {
            try
            {
                var command = new DeleteCategoryCommand { CategoryId = id };
                await _mediator.Send(command);
                return NoContent();
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}
