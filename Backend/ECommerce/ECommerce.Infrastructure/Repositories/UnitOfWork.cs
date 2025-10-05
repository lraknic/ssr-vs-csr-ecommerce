using ECommerce.Application.Common.Interfaces;
using ECommerce.Domain.Entities;
using ECommerce.Infrastructure.Data;

namespace ECommerce.Infrastructure.Repositories
{
    public class UnitOfWork : IUnitOfWork
    {
        private readonly ECommerceDbContext _context;
        private bool _disposed = false;

        public UnitOfWork(ECommerceDbContext context)
        {
            _context = context;
        }

        private IGenericRepository<User>? _users;
        private IGenericRepository<UserAddress>? _userAddresses;
        private IGenericRepository<Category>? _categories;
        private IGenericRepository<Product>? _products;
        private IGenericRepository<ProductImage>? _productImages;
        private IGenericRepository<FeaturedProduct>? _featuredProducts;
        private IGenericRepository<Cart>? _carts;
        private IGenericRepository<CartItem>? _cartItems;
        private IGenericRepository<Order>? _orders;
        private IGenericRepository<OrderItem>? _orderItems;
        private IGenericRepository<DeliveryAddress>? _deliveryAddresses;

        public IGenericRepository<User> Users => _users ??= new GenericRepository<User>(_context);
        public IGenericRepository<UserAddress> UserAddresses => _userAddresses ??= new GenericRepository<UserAddress>(_context);
        public IGenericRepository<Category> Categories => _categories ??= new GenericRepository<Category>(_context);
        public IGenericRepository<Product> Products => _products ??= new GenericRepository<Product>(_context);
        public IGenericRepository<ProductImage> ProductImages => _productImages ??= new GenericRepository<ProductImage>(_context);
        public IGenericRepository<FeaturedProduct> FeaturedProducts => _featuredProducts ??= new GenericRepository<FeaturedProduct>(_context);
        public IGenericRepository<Cart> Carts => _carts ??= new GenericRepository<Cart>(_context);
        public IGenericRepository<CartItem> CartItems => _cartItems ??= new GenericRepository<CartItem>(_context);
        public IGenericRepository<Order> Orders => _orders ??= new GenericRepository<Order>(_context);
        public IGenericRepository<OrderItem> OrderItems => _orderItems ??= new GenericRepository<OrderItem>(_context);
        public IGenericRepository<DeliveryAddress> DeliveryAddresses => _deliveryAddresses ??= new GenericRepository<DeliveryAddress>(_context);

        public async Task<int> SaveChangesAsync()
        {
            return await _context.SaveChangesAsync();
        }

        public void Dispose()
        {
            Dispose(true);
            GC.SuppressFinalize(this);
        }

        protected virtual void Dispose(bool disposing)
        {
            if (!_disposed && disposing)
            {
                _context.Dispose();
            }
            _disposed = true;
        }
    }
}
