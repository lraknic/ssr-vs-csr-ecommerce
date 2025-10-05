using ECommerce.Application.DTOs.Auth;

namespace ECommerce.Application.Common.Interfaces
{
    public interface IAuthService
    {
        Task<AuthResponseDto> LoginAsync(LoginDto loginDto);
        Task<AuthResponseDto> RegisterAsync(RegisterDto registerDto);
        Task<AuthResponseDto> GetUserByIdAsync(int userId);
    }
}
