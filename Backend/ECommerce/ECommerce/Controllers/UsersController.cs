using ECommerce.Application.Common.Interfaces;
using ECommerce.Application.DTOs.Auth;
using ECommerce.Application.DTOs.Common;
using ECommerce.Application.DTOs.User;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class UsersController : ControllerBase
    {
        private readonly IUserService _userService;

        public UsersController(IUserService userService)
        {
            _userService = userService;
        }

        [HttpGet("profile")]
        public async Task<ActionResult<UserDto>> GetProfile()
        {
            var userId = GetCurrentUserId();
            var user = await _userService.GetUserProfileAsync(userId);

            if (user == null)
                return NotFound("User not found");

            return Ok(user);
        }

        [HttpPut("profile")]
        public async Task<ActionResult<UserDto>> UpdateProfile(UpdateUserProfileDto updateProfileDto)
        {
            try
            {
                var userId = GetCurrentUserId();
                var user = await _userService.UpdateUserProfileAsync(userId, updateProfileDto);

                if (user == null)
                    return NotFound("User not found");

                return Ok(user);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut("change-password")]
        public async Task<ActionResult> ChangePassword(ChangePasswordDto changePasswordDto)
        {
            try
            {
                var userId = GetCurrentUserId();
                var result = await _userService.ChangePasswordAsync(userId, changePasswordDto);

                if (!result)
                    return NotFound("User not found");

                return Ok(new { message = "Password changed successfully" });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpDelete("profile")]
        public async Task<ActionResult> DeleteAccount()
        {
            var userId = GetCurrentUserId();
            var result = await _userService.DeleteUserAccountAsync(userId);

            if (!result)
                return NotFound("User not found");

            return Ok(new { message = "Account deleted successfully" });
        }

        [HttpPut("admin/{id}/disable")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult> DisableUser(int id)
        {
            try
            {
                var adminUserId = GetCurrentUserId();
                var result = await _userService.DisableUserAccountAsync(adminUserId, id);

                if (!result)
                    return NotFound("User not found");

                return Ok(new { message = "User account disabled successfully" });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut("admin/{id}/enable")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult> EnableUser(int id)
        {
            var result = await _userService.EnableUserAccountAsync(id);

            if (!result)
                return NotFound("User not found");

            return Ok(new { message = "User account enabled successfully" });
        }

        [HttpGet("admin/all")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<PagedResult<UserManagementDto>>> GetAllUsers([FromQuery] UserFilterDto filter)
        {
            var users = await _userService.GetAllUsersAsync(filter);
            return Ok(users);
        }

        [HttpGet("admin/statistics")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<UserStatisticsDto>> GetUserStatistics()
        {
            var statistics = await _userService.GetUserStatisticsAsync();
            return Ok(statistics);
        }

        [HttpPut("admin/{id}/change-type")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<UserDto>> ChangeUserType(int id, ChangeUserTypeDto changeUserTypeDto)
        {
            try
            {
                var adminUserId = GetCurrentUserId();
                var user = await _userService.ChangeUserTypeAsync(adminUserId, id, changeUserTypeDto);

                if (user == null)
                    return NotFound("User not found");

                return Ok(user);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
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
