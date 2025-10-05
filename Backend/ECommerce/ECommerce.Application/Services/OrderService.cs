using ECommerce.Application.Common;
using ECommerce.Application.Common.Interfaces;
using ECommerce.Application.DTOs.Common;
using ECommerce.Application.DTOs.Order;
using ECommerce.Domain.Entities;
using ECommerce.Domain.Enums;

namespace ECommerce.Application.Services
{
    public class OrderService : IOrderService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly ICartService _cartService;

        public OrderService(IUnitOfWork unitOfWork, ICartService cartService)
        {
            _unitOfWork = unitOfWork;
            _cartService = cartService;
        }

        public async Task<OrderDto> CreateOrderFromCartAsync(int userId, CreateOrderDto createOrderDto)
        {
            var cart = await _unitOfWork.Carts.FirstOrDefaultAsync(c => c.UserId == userId);
            if (cart == null)
            {
                throw new InvalidOperationException("Košarica nije pronađena");
            }

            var cartItems = await _unitOfWork.CartItems.FindAsync(ci => ci.CartId == cart.Id);
            if (!cartItems.Any())
            {
                throw new InvalidOperationException("Košarica je prazna");
            }

            var userAddress = await _unitOfWork.UserAddresses.GetByIdAsync(createOrderDto.DeliveryAddressId);
            if (userAddress == null || userAddress.UserId != userId || userAddress.IsDeleted)
            {
                throw new InvalidOperationException("Neispravna adresa za dostavu");
            }

            var deliveryAddress = new DeliveryAddress
            {
                FirstName = userAddress.FirstName,
                LastName = userAddress.LastName,
                Phone = userAddress.Phone,
                AddressLine1 = userAddress.AddressLine1,
                AddressLine2 = userAddress.AddressLine2,
                City = userAddress.City,
                PostalCode = userAddress.PostalCode,
                Country = userAddress.Country
            };

            await _unitOfWork.DeliveryAddresses.AddAsync(deliveryAddress);
            await _unitOfWork.SaveChangesAsync();

            decimal totalAmount = 0;
            var orderItems = new List<OrderItem>();

            var updatedProducts = new List<Product>();
            foreach (var cartItem in cartItems)
            {
                var product = await _unitOfWork.Products.GetByIdAsync(cartItem.ProductId);
                if (product == null)
                {
                    throw new InvalidOperationException($"Proizvod {cartItem.ProductId} nije pronađen");
                }

                if (!product.IsAvailable)
                {
                    throw new InvalidOperationException($"Proizvod {product.Name} nije dostupan");
                }

                if (product.StockQuantity < cartItem.Quantity)
                {
                    throw new InvalidOperationException($"Nedovoljna količina za {product.Name}. Dostupno: {product.StockQuantity}, Potrebno: {cartItem.Quantity}");
                }

                var itemTotal = product.Price * cartItem.Quantity;
                totalAmount += itemTotal;

                orderItems.Add(new OrderItem
                {
                    ProductId = product.Id,
                    ProductName = product.Name,
                    UnitPrice = product.Price,
                    Quantity = cartItem.Quantity,
                    TotalPrice = itemTotal
                });

                product.StockQuantity -= cartItem.Quantity;
                _unitOfWork.Products.Update(product);
                updatedProducts.Add(product);
            }

            var order = new Order
            {
                UserId = userId,
                DeliveryAddressId = deliveryAddress.Id,
                TotalAmount = totalAmount,
                OrderStatus = OrderStatus.Pending,
                PaymentMethod = createOrderDto.PaymentMethod,
                OrderDate = DateTime.UtcNow,
                Notes = createOrderDto.Notes
            };

            await _unitOfWork.Orders.AddAsync(order);
            await _unitOfWork.SaveChangesAsync();

            foreach (var orderItem in orderItems)
            {
                orderItem.OrderId = order.Id;
            }
            await _unitOfWork.OrderItems.AddRangeAsync(orderItems);

            _unitOfWork.CartItems.RemoveRange(cartItems);

            await _unitOfWork.SaveChangesAsync();

            await _cartService.SynchronizeCartStockAsync(updatedProducts);

            return await GetOrderByIdInternalAsync(order.Id);
        }

        public async Task<OrderDto?> GetOrderByIdAsync(int orderId, int userId)
        {
            var order = await _unitOfWork.Orders.FirstOrDefaultAsync(o => o.Id == orderId && o.UserId == userId);
            if (order == null) return null;

            return await GetOrderByIdInternalAsync(orderId);
        }

        public async Task<OrderDto?> GetOrderByIdForAdminAsync(int orderId)
        {
            var order = await _unitOfWork.Orders.GetByIdAsync(orderId);
            if (order == null) return null;

            return await GetOrderByIdInternalAsync(orderId);
        }

        public async Task<IEnumerable<OrderDto>> GetUserOrdersAsync(int userId)
        {
            var orders = await _unitOfWork.Orders.FindAsync(o => o.UserId == userId);
            var orderDtos = new List<OrderDto>();

            foreach (var order in orders.OrderByDescending(o => o.OrderDate))
            {
                orderDtos.Add(await GetOrderByIdInternalAsync(order.Id));
            }

            return orderDtos;
        }

        public async Task<PagedResult<OrderDto>> GetOrdersAsync(OrderFilterDto filter)
        {
            var query = await _unitOfWork.Orders.GetAllAsync();
            var ordersQuery = query.AsQueryable();

            if (filter.OrderStatus.HasValue)
            {
                ordersQuery = ordersQuery.Where(o => o.OrderStatus == filter.OrderStatus.Value);
            }

            ordersQuery = await SearchOrders(ordersQuery, filter.SearchTerm);

            ordersQuery = ordersQuery.OrderByDescending(o => o.OrderDate);

            var totalCount = ordersQuery.Count();

            var orders = ordersQuery
                .Skip((filter.Page - 1) * filter.PageSize)
                .Take(filter.PageSize)
                .ToList();

            var orderDtos = new List<OrderDto>();
            foreach (var order in orders)
            {
                orderDtos.Add(await GetOrderByIdInternalAsync(order.Id));
            }

            return new PagedResult<OrderDto>
            {
                Items = orderDtos,
                TotalCount = totalCount,
                Page = filter.Page,
                PageSize = filter.PageSize
            };
        }

        public async Task<OrderStatisticsDto> GetOrderStatisticsAsync(string? searchTerm = null)
        {
            var query = await _unitOfWork.Orders.GetAllAsync();
            var ordersQuery = query.AsQueryable();

            ordersQuery = await SearchOrders(ordersQuery, searchTerm);

            var orders = ordersQuery.ToList();
            var totalOrders = orders.Count;

            var statusCounts = orders
                .GroupBy(o => o.OrderStatus)
                .ToDictionary(g => g.Key, g => g.Count());

            var allStatuses = Enum.GetValues<OrderStatus>();
            foreach (var status in allStatuses)
            {
                if (!statusCounts.ContainsKey(status))
                {
                    statusCounts[status] = 0;
                }
            }

            return new OrderStatisticsDto
            {
                TotalOrders = totalOrders,
                StatusCounts = statusCounts
            };
        }

        private async Task<IQueryable<Order>> SearchOrders(IQueryable<Order> ordersQuery, string? searchTerm)
        {
            if (!string.IsNullOrEmpty(searchTerm))
            {
                var searchTermLower = searchTerm.ToLower().Trim();

                var users = await _unitOfWork.Users.GetAllAsync();
                var userIds = users.Where(u =>
                    u.FirstName.ToLower().Contains(searchTermLower) ||
                    u.LastName.ToLower().Contains(searchTermLower) ||
                    (u.FirstName + " " + u.LastName).ToLower().Contains(searchTermLower) ||
                    u.Id.ToString().Contains(searchTermLower)
                ).Select(u => u.Id).ToList();

                ordersQuery = ordersQuery.Where(o =>
                    o.Id.ToString().Contains(searchTermLower) ||
                    userIds.Contains(o.UserId)
                );
            }

            return ordersQuery;
        }

        public async Task<ServiceResult> UpdateOrderStatusAsync(int orderId, UpdateOrderStatusDto updateStatusDto)
        {
            var order = await _unitOfWork.Orders.GetByIdAsync(orderId);
            if (order == null) return null;

            if (!order.CanTransitionTo(updateStatusDto.OrderStatus))
            {
                return ServiceResult<OrderDto>.Failure($"Promjena statusa narudžbe s '{GetStatusText(order.OrderStatus)}' na '{GetStatusText(updateStatusDto.OrderStatus)}' nije moguća");
            }

            order.TransitionTo(updateStatusDto.OrderStatus);
            _unitOfWork.Orders.Update(order);
            await _unitOfWork.SaveChangesAsync();

            return ServiceResult.Success("Status narudžbe je uspješno ažuriran");
        }

        public async Task<ServiceResult> CancelOrderAsync(int orderId, int userId)
        {
            var order = await _unitOfWork.Orders.FirstOrDefaultAsync(o => o.Id == orderId && o.UserId == userId);
            if (order == null)
            {
                return ServiceResult.Failure("Narudžba nije pronađena");
            }

            if (!order.CanBeCancelledByUser())
            {
                return ServiceResult.Failure($"Narudžba u statusu '{GetStatusText(order.OrderStatus)}' ne može biti otkazana");
            }

            var orderItems = await _unitOfWork.OrderItems.FindAsync(oi => oi.OrderId == orderId);
            foreach (var orderItem in orderItems)
            {
                var product = await _unitOfWork.Products.GetByIdAsync(orderItem.ProductId);
                if (product != null)
                {
                    product.StockQuantity += orderItem.Quantity;
                    _unitOfWork.Products.Update(product);
                }
            }

            order.TransitionTo(OrderStatus.Cancelled);
            _unitOfWork.Orders.Update(order);
            await _unitOfWork.SaveChangesAsync();

            return ServiceResult.Success("Narudžba je uspješno otkazana");
        }

        private async Task<OrderDto> GetOrderByIdInternalAsync(int orderId)
        {
            var order = await _unitOfWork.Orders.GetByIdAsync(orderId);
            var user = await _unitOfWork.Users.GetByIdAsync(order!.UserId);
            var deliveryAddress = await _unitOfWork.DeliveryAddresses.GetByIdAsync(order.DeliveryAddressId);
            var orderItems = await _unitOfWork.OrderItems.FindAsync(oi => oi.OrderId == orderId);

            var orderItemDtos = new List<OrderItemDto>();

            foreach (var orderItem in orderItems)
            {
                var productImages = await _unitOfWork.ProductImages.FindAsync(pi => pi.ProductId == orderItem.ProductId);
                var primaryImageUrl = productImages.OrderBy(i => i.DisplayOrder).FirstOrDefault()?.ImageUrl;

                orderItemDtos.Add(new OrderItemDto
                {
                    Id = orderItem.Id,
                    ProductId = orderItem.ProductId,
                    ProductName = orderItem.ProductName,
                    UnitPrice = orderItem.UnitPrice,
                    Quantity = orderItem.Quantity,
                    TotalPrice = orderItem.TotalPrice,
                    PrimaryImageUrl = primaryImageUrl
                });
            }

            return new OrderDto
            {
                Id = order.Id,
                UserId = order.UserId,
                UserName = $"{user!.FirstName} {user.LastName}",
                DeliveryAddressId = order.DeliveryAddressId,
                DeliveryAddress = new DeliveryAddressDto
                {
                    Id = deliveryAddress!.Id,
                    FirstName = deliveryAddress.FirstName,
                    LastName = deliveryAddress.LastName,
                    Phone = deliveryAddress.Phone,
                    AddressLine1 = deliveryAddress.AddressLine1,
                    AddressLine2 = deliveryAddress.AddressLine2,
                    City = deliveryAddress.City,
                    PostalCode = deliveryAddress.PostalCode,
                    Country = deliveryAddress.Country
                },
                TotalAmount = order.TotalAmount,
                OrderStatus = order.OrderStatus,
                PaymentMethod = order.PaymentMethod,
                OrderDate = order.OrderDate,
                Notes = order.Notes,
                CreatedAt = order.CreatedAt,
                UpdatedAt = order.UpdatedAt,
                Items = orderItemDtos
            };
        }

        private string GetStatusText(OrderStatus status)
        {
            return status switch
            {
                OrderStatus.Pending => "Na čekanju",
                OrderStatus.Confirmed => "Potvrđena",
                OrderStatus.Shipped => "Poslana",
                OrderStatus.Delivered => "Dostavljena",
                OrderStatus.Cancelled => "Otkazana",
                OrderStatus.Refunded => "Povrat",
                _ => status.ToString()
            };
        }
    }
}
