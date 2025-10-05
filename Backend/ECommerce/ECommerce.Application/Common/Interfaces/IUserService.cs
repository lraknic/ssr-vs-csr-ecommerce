using ECommerce.Application.DTOs.Auth;
using ECommerce.Application.DTOs.Common;
using ECommerce.Application.DTOs.User;

namespace ECommerce.Application.Common.Interfaces
{
    public interface IUserService
    {
        Task<UserDto?> GetUserProfileAsync(int userId);
        Task<UserDto?> UpdateUserProfileAsync(int userId, UpdateUserProfileDto updateProfileDto);
        Task<bool> ChangePasswordAsync(int userId, ChangePasswordDto changePasswordDto);
        Task<bool> DeleteUserAccountAsync(int userId);
        Task<bool> DisableUserAccountAsync(int adminUserId, int targetUserId);
        Task<bool> EnableUserAccountAsync(int targetUserId);
        Task<PagedResult<UserManagementDto>> GetAllUsersAsync(UserFilterDto filter);
        Task<UserStatisticsDto> GetUserStatisticsAsync();
        Task<UserDto?> ChangeUserTypeAsync(int adminUserId, int targetUserId, ChangeUserTypeDto changeUserTypeDto);
    }
}
