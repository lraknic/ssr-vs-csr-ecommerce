using ECommerce.Application.Common.Interfaces;
using ECommerce.Application.DTOs.UserAddress;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class AddressesController : ControllerBase
    {
        private readonly IUserAddressService _userAddressService;

        public AddressesController(IUserAddressService userAddressService)
        {
            _userAddressService = userAddressService;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<UserAddressDto>>> GetMyAddresses()
        {
            var userId = GetCurrentUserId();
            var addresses = await _userAddressService.GetUserAddressesAsync(userId);
            return Ok(addresses);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<UserAddressDto>> GetAddress(int id)
        {
            var userId = GetCurrentUserId();
            var address = await _userAddressService.GetAddressByIdAsync(id, userId);

            if (address == null)
            {
                return NotFound("Address not found");
            }

            return Ok(address);
        }

        [HttpGet("default")]
        public async Task<ActionResult<UserAddressDto>> GetDefaultAddress()
        {
            var userId = GetCurrentUserId();
            var address = await _userAddressService.GetDefaultAddressAsync(userId);

            if (address == null)
            {
                return NotFound("No default address found");
            }

            return Ok(address);
        }

        [HttpPost]
        public async Task<ActionResult<UserAddressDto>> CreateAddress(CreateUserAddressDto createAddressDto)
        {
            var userId = GetCurrentUserId();
            var address = await _userAddressService.CreateAddressAsync(userId, createAddressDto);
            return CreatedAtAction(nameof(GetAddress), new { id = address.Id }, address);
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<UserAddressDto>> UpdateAddress(int id, UpdateUserAddressDto updateAddressDto)
        {
            var userId = GetCurrentUserId();
            var address = await _userAddressService.UpdateAddressAsync(id, userId, updateAddressDto);

            if (address == null)
            {
                return NotFound("Address not found");
            }

            return Ok(address);
        }

        [HttpDelete("{id}")]
        public async Task<ActionResult> DeleteAddress(int id)
        {
            var userId = GetCurrentUserId();
            var result = await _userAddressService.DeleteAddressAsync(id, userId);

            if (!result)
            {
                return NotFound("Address not found");
            }

            return NoContent();
        }

        [HttpPut("{id}/set-default")]
        public async Task<ActionResult> SetDefaultAddress(int id)
        {
            var userId = GetCurrentUserId();
            var result = await _userAddressService.SetDefaultAddressAsync(id, userId);

            if (!result)
            {
                return NotFound("Address not found");
            }

            return NoContent();
        }

        private int GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst("UserId");
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
            {
                throw new UnauthorizedAccessException("Invalid user token");
            }
            return userId;
        }
    }
}
