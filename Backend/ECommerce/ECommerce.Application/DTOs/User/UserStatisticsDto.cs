namespace ECommerce.Application.DTOs.User
{
    public class UserStatisticsDto
    {
        public int TotalUsers { get; set; }
        public int RegisteredUsers { get; set; }
        public int AdminUsers { get; set; }
        public int NewUsersLast30Days { get; set; }
        public int UsersWithOrders { get; set; }
        public decimal AverageOrdersPerUser { get; set; }
        public decimal AverageOrderValuePerUser { get; set; }
    }
}
