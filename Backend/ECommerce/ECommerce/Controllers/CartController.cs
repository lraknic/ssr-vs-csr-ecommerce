using ECommerce.Application.Common.Interfaces;
using ECommerce.Application.DTOs.Cart;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class CartController : ControllerBase
    {
        private readonly ICartService _cartService;

        public CartController(ICartService cartService)
        {
            _cartService = cartService;
        }

        [HttpGet("user/{userId}")]
        public async Task<ActionResult<CartDto>> GetCart(int userId)
        {
            var cart = await _cartService.GetCartByUserIdAsync(userId);
            return Ok(cart);
        }

        [HttpPost("user/{userId}/items")]
        public async Task<ActionResult<CartDto>> AddItemToCart(int userId, AddToCartDto addToCartDto)
        {
            try
            {
                var cart = await _cartService.AddItemToCartAsync(userId, addToCartDto);
                return Ok(cart);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut("user/{userId}/items/{productId}")]
        public async Task<ActionResult<CartDto>> UpdateCartItem(int userId, int productId, [FromQuery] int quantity)
        {
            try
            {
                var cart = await _cartService.UpdateCartItemAsync(userId, productId, quantity);
                if (cart == null)
                    return NotFound("Cart or item not found");

                return Ok(cart);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpDelete("user/{userId}/items/{productId}")]
        public async Task<ActionResult> RemoveItemFromCart(int userId, int productId)
        {
            var result = await _cartService.RemoveItemFromCartAsync(userId, productId);
            if (!result)
                return NotFound("Cart or item not found");

            return NoContent();
        }

        [HttpDelete("user/{userId}")]
        public async Task<ActionResult> ClearCart(int userId)
        {
            var result = await _cartService.ClearCartAsync(userId);
            if (!result)
                return NotFound("Cart not found");

            return NoContent();
        }

        [HttpGet("user/{userId}/total")]
        public async Task<ActionResult<decimal>> GetCartTotal(int userId)
        {
            var total = await _cartService.GetCartTotalAsync(userId);
            return Ok(total);
        }
    }
}
