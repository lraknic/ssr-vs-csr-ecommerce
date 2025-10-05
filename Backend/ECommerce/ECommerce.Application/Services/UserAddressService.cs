using ECommerce.Application.Common.Interfaces;
using ECommerce.Application.DTOs.UserAddress;
using ECommerce.Domain.Entities;

namespace ECommerce.Application.Services
{
    public class UserAddressService : IUserAddressService
    {
        private readonly IUnitOfWork _unitOfWork;

        public UserAddressService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IEnumerable<UserAddressDto>> GetUserAddressesAsync(int userId)
        {
            var addresses = await _unitOfWork.UserAddresses.FindAsync(a => a.UserId == userId && !a.IsDeleted);
            return addresses.Select(MapToDto);
        }

        public async Task<UserAddressDto?> GetAddressByIdAsync(int addressId, int userId)
        {
            var address = await _unitOfWork.UserAddresses.FirstOrDefaultAsync(a => a.Id == addressId && a.UserId == userId && !a.IsDeleted);
            return address == null ? null : MapToDto(address);
        }

        public async Task<UserAddressDto?> GetDefaultAddressAsync(int userId)
        {
            var address = await _unitOfWork.UserAddresses.FirstOrDefaultAsync(a => a.UserId == userId && a.IsDefault && !a.IsDeleted);
            return address == null ? null : MapToDto(address);
        }

        public async Task<UserAddressDto> CreateAddressAsync(int userId, CreateUserAddressDto createAddressDto)
        {
            if (createAddressDto.IsDefault)
            {
                await UnsetOtherDefaultAddresses(userId);
            }

            var address = new UserAddress
            {
                UserId = userId,
                FirstName = createAddressDto.FirstName,
                LastName = createAddressDto.LastName,
                Phone = createAddressDto.Phone,
                AddressLine1 = createAddressDto.AddressLine1,
                AddressLine2 = createAddressDto.AddressLine2,
                City = createAddressDto.City,
                PostalCode = createAddressDto.PostalCode,
                Country = createAddressDto.Country,
                IsDefault = createAddressDto.IsDefault
            };

            await _unitOfWork.UserAddresses.AddAsync(address);
            await _unitOfWork.SaveChangesAsync();

            return MapToDto(address);
        }

        public async Task<UserAddressDto?> UpdateAddressAsync(int addressId, int userId, UpdateUserAddressDto updateAddressDto)
        {
            var address = await _unitOfWork.UserAddresses.FirstOrDefaultAsync(a => a.Id == addressId && a.UserId == userId && !a.IsDeleted);
            if (address == null) return null;

            if (updateAddressDto.IsDefault && !address.IsDefault)
            {
                await UnsetOtherDefaultAddresses(userId);
            }

            address.FirstName = updateAddressDto.FirstName;
            address.LastName = updateAddressDto.LastName;
            address.Phone = updateAddressDto.Phone;
            address.AddressLine1 = updateAddressDto.AddressLine1;
            address.AddressLine2 = updateAddressDto.AddressLine2;
            address.City = updateAddressDto.City;
            address.PostalCode = updateAddressDto.PostalCode;
            address.Country = updateAddressDto.Country;
            address.IsDefault = updateAddressDto.IsDefault;

            _unitOfWork.UserAddresses.Update(address);
            await _unitOfWork.SaveChangesAsync();

            return MapToDto(address);
        }

        public async Task<bool> DeleteAddressAsync(int addressId, int userId)
        {
            var address = await _unitOfWork.UserAddresses.FirstOrDefaultAsync(a => a.Id == addressId && a.UserId == userId && !a.IsDeleted);
            if (address == null) return false;

            address.IsDeleted = true;

            if (address.IsDefault)
            {
                address.IsDefault = false;
            }

            _unitOfWork.UserAddresses.Update(address);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }

        public async Task<bool> SetDefaultAddressAsync(int addressId, int userId)
        {
            var address = await _unitOfWork.UserAddresses.FirstOrDefaultAsync(a => a.Id == addressId && a.UserId == userId && !a.IsDeleted);
            if (address == null) return false;

            await UnsetOtherDefaultAddresses(userId);

            address.IsDefault = true;
            _unitOfWork.UserAddresses.Update(address);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }

        private async Task UnsetOtherDefaultAddresses(int userId)
        {
            var defaultAddresses = await _unitOfWork.UserAddresses.FindAsync(a => a.UserId == userId && a.IsDefault && !a.IsDeleted);
            foreach (var addr in defaultAddresses)
            {
                addr.IsDefault = false;
                _unitOfWork.UserAddresses.Update(addr);
            }
        }

        private static UserAddressDto MapToDto(UserAddress address)
        {
            return new UserAddressDto
            {
                Id = address.Id,
                UserId = address.UserId,
                FirstName = address.FirstName,
                LastName = address.LastName,
                Phone = address.Phone,
                AddressLine1 = address.AddressLine1,
                AddressLine2 = address.AddressLine2,
                City = address.City,
                PostalCode = address.PostalCode,
                Country = address.Country,
                IsDefault = address.IsDefault,
                CreatedAt = address.CreatedAt,
                UpdatedAt = address.UpdatedAt
            };
        }
    }
}
