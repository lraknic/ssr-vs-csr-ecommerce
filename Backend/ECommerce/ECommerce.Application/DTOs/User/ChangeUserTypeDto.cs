using ECommerce.Domain.Enums;
using System.ComponentModel.DataAnnotations;

namespace ECommerce.Application.DTOs.User
{
    public class ChangeUserTypeDto
    {
        [Required]
        public UserType UserType { get; set; }
    }
}
