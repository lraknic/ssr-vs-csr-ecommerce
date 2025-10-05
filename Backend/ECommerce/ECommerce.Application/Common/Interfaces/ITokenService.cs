using ECommerce.Domain.Entities;

namespace ECommerce.Application.Common.Interfaces
{
    public interface ITokenService
    {
        string GenerateToken(User user);
        int? ValidateToken(string token);
    }
}
