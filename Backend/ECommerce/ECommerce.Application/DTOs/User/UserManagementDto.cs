using ECommerce.Domain.Enums;

namespace ECommerce.Application.DTOs.User
{
    public class UserManagementDto
    {
        public int Id { get; set; }
        public string Email { get; set; } = string.Empty;
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string? Phone { get; set; }
        public UserType UserType { get; set; }
        public DateTime CreatedAt { get; set; }
        public int OrderCount { get; set; }
        public decimal TotalOrderValue { get; set; }
        public DateTime? LastOrderDate { get; set; }
        public bool IsDisabled { get; set; }
    }
}
