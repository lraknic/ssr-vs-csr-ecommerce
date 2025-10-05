using ECommerce.Application.Common.Interfaces;
using ECommerce.Application.DTOs.Auth;
using ECommerce.Application.DTOs.Common;
using ECommerce.Application.DTOs.User;
using ECommerce.Domain.Entities;
using ECommerce.Domain.Enums;

namespace ECommerce.Application.Services
{
    public class UserService : IUserService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IPasswordService _passwordService;

        public UserService(IUnitOfWork unitOfWork, IPasswordService passwordService)
        {
            _unitOfWork = unitOfWork;
            _passwordService = passwordService;
        }

        public async Task<UserDto?> GetUserProfileAsync(int userId)
        {
            var user = await _unitOfWork.Users.GetByIdAsync(userId);
            if (user == null || user.IsDeleted || user.IsDisabled)
                return null;

            return MapToUserDto(user);
        }

        public async Task<UserDto?> UpdateUserProfileAsync(int userId, UpdateUserProfileDto updateProfileDto)
        {
            var user = await _unitOfWork.Users.GetByIdAsync(userId);
            if (user == null || user.IsDeleted || user.IsDisabled)
                return null;

            if (user.Email != updateProfileDto.Email)
            {
                var existingUser = await _unitOfWork.Users.FirstOrDefaultAsync(u => u.Email == updateProfileDto.Email && !u.IsDeleted);
                if (existingUser != null)
                {
                    throw new InvalidOperationException("Email address is already in use");
                }
            }

            user.FirstName = updateProfileDto.FirstName;
            user.LastName = updateProfileDto.LastName;
            user.Phone = updateProfileDto.Phone;
            user.Email = updateProfileDto.Email;

            _unitOfWork.Users.Update(user);
            await _unitOfWork.SaveChangesAsync();

            return MapToUserDto(user);
        }

        public async Task<bool> ChangePasswordAsync(int userId, ChangePasswordDto changePasswordDto)
        {
            var user = await _unitOfWork.Users.GetByIdAsync(userId);
            if (user == null || user.IsDeleted || user.IsDisabled)
                return false;

            if (!_passwordService.VerifyPassword(changePasswordDto.CurrentPassword, user.Password))
            {
                throw new InvalidOperationException("Trenutačna lozinka je kriva");
            }

            user.Password = _passwordService.HashPassword(changePasswordDto.NewPassword);
            _unitOfWork.Users.Update(user);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }

        public async Task<bool> DeleteUserAccountAsync(int userId)
        {
            var user = await _unitOfWork.Users.GetByIdAsync(userId);
            if (user == null || user.IsDeleted)
                return false;

            user.IsDeleted = true;
            _unitOfWork.Users.Update(user);

            var userAddresses = await _unitOfWork.UserAddresses.FindAsync(a => a.UserId == userId && !a.IsDeleted);
            foreach (var address in userAddresses)
            {
                address.IsDeleted = true;
                _unitOfWork.UserAddresses.Update(address);
            }

            await _unitOfWork.SaveChangesAsync();
            return true;
        }

        public async Task<bool> DisableUserAccountAsync(int adminUserId, int targetUserId)
        {
            if (adminUserId == targetUserId)
            {
                throw new InvalidOperationException("Ne možeš deaktivirati svoj račun");
            }

            var user = await _unitOfWork.Users.GetByIdAsync(targetUserId);
            if (user == null || user.IsDeleted)
                return false;

            if (user.UserType == UserType.Admin)
            {
                throw new InvalidOperationException("Ne možeš deaktivirati administratorski račun");
            }

            user.IsDisabled = true;
            _unitOfWork.Users.Update(user);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }

        public async Task<bool> EnableUserAccountAsync(int targetUserId)
        {
            var user = await _unitOfWork.Users.GetByIdAsync(targetUserId);
            if (user == null || user.IsDeleted)
                return false;

            user.IsDisabled = false;
            _unitOfWork.Users.Update(user);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }

        public async Task<PagedResult<UserManagementDto>> GetAllUsersAsync(UserFilterDto filter)
        {
            var users = await _unitOfWork.Users.FindAsync(u => !u.IsDeleted);
            var usersQuery = users.AsQueryable();

            if (filter.UserType.HasValue)
            {
                usersQuery = usersQuery.Where(u => u.UserType == filter.UserType.Value);
            }

            if (!string.IsNullOrEmpty(filter.SearchTerm))
            {
                var searchTerm = filter.SearchTerm.ToLower().Trim();
                usersQuery = usersQuery.Where(u =>
                    u.FirstName.ToLower().Contains(searchTerm) ||
                    u.LastName.ToLower().Contains(searchTerm) ||
                    (u.FirstName + " " + u.LastName).ToLower().Contains(searchTerm) ||
                    u.Email.ToLower().Contains(searchTerm) ||
                    u.Id.ToString().Contains(searchTerm)
                );
            }

            usersQuery = usersQuery.OrderByDescending(u => u.CreatedAt);

            var totalCount = usersQuery.Count();

            var pagedUsers = usersQuery
                .Skip((filter.Page - 1) * filter.PageSize)
                .Take(filter.PageSize)
                .ToList();

            var allOrders = await _unitOfWork.Orders.GetAllAsync();

            var userManagementDtos = new List<UserManagementDto>();
            foreach (var user in pagedUsers)
            {
                var userOrders = allOrders.Where(o => o.UserId == user.Id).ToList();

                userManagementDtos.Add(new UserManagementDto
                {
                    Id = user.Id,
                    Email = user.Email,
                    FirstName = user.FirstName,
                    LastName = user.LastName,
                    Phone = user.Phone,
                    UserType = user.UserType,
                    CreatedAt = user.CreatedAt,
                    OrderCount = userOrders.Count,
                    TotalOrderValue = userOrders.Sum(o => o.TotalAmount),
                    LastOrderDate = userOrders.Any() ? userOrders.Max(o => o.OrderDate) : null,
                    IsDisabled = user.IsDisabled
                });
            }

            return new PagedResult<UserManagementDto>
            {
                Items = userManagementDtos,
                TotalCount = totalCount,
                Page = filter.Page,
                PageSize = filter.PageSize
            };
        }

        public async Task<UserStatisticsDto> GetUserStatisticsAsync()
        {
            var users = await _unitOfWork.Users.FindAsync(u => !u.IsDeleted);
            var allOrders = await _unitOfWork.Orders.GetAllAsync();

            var totalUsers = users.Count();
            var registeredUsers = users.Count(u => u.UserType == UserType.Registered);
            var adminUsers = users.Count(u => u.UserType == UserType.Admin);

            var thirtyDaysAgo = DateTime.UtcNow.AddDays(-30);
            var newUsersLast30Days = users.Count(u => u.CreatedAt >= thirtyDaysAgo);

            var userIdsWithOrders = allOrders.Select(o => o.UserId).Distinct().ToList();
            var usersWithOrders = users.Count(u => userIdsWithOrders.Contains(u.Id));

            var averageOrdersPerUser = totalUsers > 0 ? (decimal)allOrders.Count() / totalUsers : 0;

            var totalOrderValue = allOrders.Where(o => o.OrderStatus == OrderStatus.Delivered).Sum(o => o.TotalAmount);
            var averageOrderValuePerUser = totalUsers > 0 ? totalOrderValue / totalUsers : 0;

            return new UserStatisticsDto
            {
                TotalUsers = totalUsers,
                RegisteredUsers = registeredUsers,
                AdminUsers = adminUsers,
                NewUsersLast30Days = newUsersLast30Days,
                UsersWithOrders = usersWithOrders,
                AverageOrdersPerUser = Math.Round(averageOrdersPerUser, 2),
                AverageOrderValuePerUser = Math.Round(averageOrderValuePerUser, 2)
            };
        }

        public async Task<UserDto?> ChangeUserTypeAsync(int adminUserId, int targetUserId, ChangeUserTypeDto changeUserTypeDto)
        {
            if (adminUserId == targetUserId)
            {
                throw new InvalidOperationException("Nije moguće promijeniti tip korisnika za samog sebe");
            }

            var user = await _unitOfWork.Users.GetByIdAsync(targetUserId);
            if (user == null || user.IsDeleted)
                return null;

            user.UserType = changeUserTypeDto.UserType;

            if (user.UserType == UserType.Admin && user.IsDisabled)
                user.IsDisabled = false;

            _unitOfWork.Users.Update(user);
            await _unitOfWork.SaveChangesAsync();

            return MapToUserDto(user);
        }

        private static UserDto MapToUserDto(User user)
        {
            return new UserDto
            {
                Id = user.Id,
                Email = user.Email,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Phone = user.Phone,
                UserType = user.UserType,
                CreatedAt = user.CreatedAt,
                UpdatedAt = user.UpdatedAt
            };
        }
    }
}
