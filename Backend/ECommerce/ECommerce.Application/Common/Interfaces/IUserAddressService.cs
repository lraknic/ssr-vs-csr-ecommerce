using ECommerce.Application.DTOs.UserAddress;

namespace ECommerce.Application.Common.Interfaces
{
    public interface IUserAddressService
    {
        Task<IEnumerable<UserAddressDto>> GetUserAddressesAsync(int userId);
        Task<UserAddressDto?> GetAddressByIdAsync(int addressId, int userId);
        Task<UserAddressDto?> GetDefaultAddressAsync(int userId);
        Task<UserAddressDto> CreateAddressAsync(int userId, CreateUserAddressDto createAddressDto);
        Task<UserAddressDto?> UpdateAddressAsync(int addressId, int userId, UpdateUserAddressDto updateAddressDto);
        Task<bool> DeleteAddressAsync(int addressId, int userId);
        Task<bool> SetDefaultAddressAsync(int addressId, int userId);
    }
}
