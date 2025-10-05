using ECommerce.Application.Common.Interfaces;
using ECommerce.Application.DTOs.Product;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.Api.Controllers
{
    [ApiController]
    [Route("api/products/featured")]
    public class FeaturedProductsController : ControllerBase
    {
        private readonly IFeaturedProductService _featuredProductService;

        public FeaturedProductsController(IFeaturedProductService featuredProductService)
        {
            _featuredProductService = featuredProductService;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<ProductDto>>> GetFeaturedProducts()
        {
            var products = await _featuredProductService.GetFeaturedProductsAsync();
            return Ok(products);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<ProductDto>> AddFeaturedProduct(CreateFeaturedProductDto createDto)
        {
            try
            {
                var product = await _featuredProductService.AddFeaturedProductAsync(createDto);
                return Ok(product);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult> RemoveFeaturedProduct(int id)
        {
            var result = await _featuredProductService.RemoveFeaturedProductAsync(id);
            if (!result)
                return NotFound("Istaknuti proizvod nije pronađen");

            return NoContent();
        }

        [HttpPut("reorder")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult> ReorderFeaturedProducts([FromBody] Dictionary<int, int> orderMap)
        {
            var result = await _featuredProductService.ReorderFeaturedProductsAsync(orderMap);
            if (!result)
                return BadRequest("Greška pri promijeni poretka istaknutih proizvoda");

            return NoContent();
        }
    }
}