using ECommerce.Application.Common.Interfaces;
using ECommerce.Application.DTOs.Auth;
using ECommerce.Domain.Entities;
using ECommerce.Domain.Enums;

namespace ECommerce.Application.Services
{
    public class AuthService : IAuthService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly ITokenService _tokenService;
        private readonly IPasswordService _passwordService;

        public AuthService(
            IUnitOfWork unitOfWork,
            ITokenService tokenService,
            IPasswordService passwordService)
        {
            _unitOfWork = unitOfWork;
            _tokenService = tokenService;
            _passwordService = passwordService;
        }

        public async Task<AuthResponseDto> LoginAsync(LoginDto loginDto)
        {
            var users = await _unitOfWork.Users.FindAsync(u => u.Email == loginDto.Email);
            var user = users.OrderByDescending(u => u.CreatedAt).FirstOrDefault();

            if (user == null)
            {
                return new AuthResponseDto
                {
                    IsSuccess = false,
                    Message = "Neispravni podaci za prijavu"
                };
            }

            if (user.IsDeleted)
            {
                return new AuthResponseDto
                {
                    IsSuccess = false,
                    Message = "Korisnički račun nije pronađen"
                };
            }

            if (user.IsDisabled)
            {
                return new AuthResponseDto
                {
                    IsSuccess = false,
                    Message = "Korisnički račun je isključen. Molimo kontaktirajte administratora."
                };
            }

            if (!_passwordService.VerifyPassword(loginDto.Password, user.Password))
            {
                return new AuthResponseDto
                {
                    IsSuccess = false,
                    Message = "Neispravni podaci za prijavu"
                };
            }

            var token = _tokenService.GenerateToken(user);

            return new AuthResponseDto
            {
                IsSuccess = true,
                Message = "Uspješna prijava",
                Token = token,
                User = MapToUserDto(user)
            };
        }

        public async Task<AuthResponseDto> RegisterAsync(RegisterDto registerDto)
        {
            var existingUser = await _unitOfWork.Users.FirstOrDefaultAsync(u => u.Email == registerDto.Email && !u.IsDeleted);
            if (existingUser != null)
            {
                return new AuthResponseDto
                {
                    IsSuccess = false,
                    Message = "Email već postoji"
                };
            }

            var user = new User
            {
                Email = registerDto.Email,
                FirstName = registerDto.FirstName,
                LastName = registerDto.LastName,
                Phone = registerDto.Phone,
                UserType = UserType.Registered,
                Password = _passwordService.HashPassword(registerDto.Password)
            };

            await _unitOfWork.Users.AddAsync(user);
            await _unitOfWork.SaveChangesAsync();

            var token = _tokenService.GenerateToken(user);

            return new AuthResponseDto
            {
                IsSuccess = true,
                Message = "Uspješna registracija",
                Token = token,
                User = MapToUserDto(user)
            };
        }

        public async Task<AuthResponseDto> GetUserByIdAsync(int userId)
        {
            var user = await _unitOfWork.Users.GetByIdAsync(userId);
            if (user == null || user.IsDeleted)
            {
                return new AuthResponseDto
                {
                    IsSuccess = false,
                    Message = "User not found"
                };
            }

            return new AuthResponseDto
            {
                IsSuccess = true,
                Message = "User found",
                User = MapToUserDto(user)
            };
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
