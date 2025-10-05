using ECommerce.Application.Common.Interfaces;
using ECommerce.Application.DTOs.Cart;
using ECommerce.Domain.Entities;

namespace ECommerce.Application.Services
{
    public class CartService : ICartService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IProductService _productService;

        public CartService(IUnitOfWork unitOfWork, IProductService productService)
        {
            _unitOfWork = unitOfWork;
            _productService = productService;
        }

        public async Task<CartDto?> GetCartByUserIdAsync(int userId)
        {
            var cart = await _unitOfWork.Carts.FirstOrDefaultAsync(c => c.UserId == userId);
            if (cart == null) return null;

            var cartItems = await _unitOfWork.CartItems.FindAsync(ci => ci.CartId == cart.Id);
            var cartItemDtos = new List<CartItemDto>();
            decimal totalAmount = 0;

            foreach (var item in cartItems)
            {
                var product = await _productService.GetProductByIdAsync(item.ProductId, false);
                if (product != null)
                {
                    var itemTotal = product.Price * item.Quantity;
                    totalAmount += itemTotal;

                    cartItemDtos.Add(new CartItemDto
                    {
                        Id = item.Id,
                        Product = product,
                        Quantity = item.Quantity,
                        TotalPrice = itemTotal
                    });
                }
            }

            return new CartDto
            {
                Id = cart.Id,
                UserId = cart.UserId,
                Items = cartItemDtos,
                TotalAmount = totalAmount,
                CreatedAt = cart.CreatedAt,
                UpdatedAt = cart.UpdatedAt
            };
        }

        public async Task<CartDto> AddItemToCartAsync(int userId, AddToCartDto addToCartDto)
        {
            var product = await _unitOfWork.Products.GetByIdAsync(addToCartDto.ProductId);
            if (product == null || product.IsDeleted)
            {
                throw new InvalidOperationException("Proizvod nije pronađen");
            }

            if (!product.IsAvailable)
            {
                throw new InvalidOperationException("Proizvod nije dostupan");
            }

            var cart = await _unitOfWork.Carts.FirstOrDefaultAsync(c => c.UserId == userId);
            if (cart == null)
            {
                cart = new Cart { UserId = userId };
                await _unitOfWork.Carts.AddAsync(cart);
                await _unitOfWork.SaveChangesAsync();
            }

            var existingItem = await _unitOfWork.CartItems.FirstOrDefaultAsync(ci =>
                ci.CartId == cart.Id && ci.ProductId == addToCartDto.ProductId);

            if (existingItem != null)
            {
                var newTotalQuantity = existingItem.Quantity + addToCartDto.Quantity;

                if (newTotalQuantity > product.StockQuantity)
                {
                    throw new InvalidOperationException($"Nije moguće dodati količinu: {addToCartDto.Quantity}. Dostupna količina: {product.StockQuantity}.");
                }

                existingItem.Quantity = newTotalQuantity;
                _unitOfWork.CartItems.Update(existingItem);
            }
            else
            {
                if (addToCartDto.Quantity > product.StockQuantity)
                {
                    throw new InvalidOperationException($"Nije moguće dodati količinu: {addToCartDto.Quantity}. Dostupna količina: {product.StockQuantity}.");
                }

                var cartItem = new CartItem
                {
                    CartId = cart.Id,
                    ProductId = addToCartDto.ProductId,
                    Quantity = addToCartDto.Quantity
                };
                await _unitOfWork.CartItems.AddAsync(cartItem);
            }

            await _unitOfWork.SaveChangesAsync();
            return (await GetCartByUserIdAsync(userId))!;
        }

        public async Task<CartDto?> UpdateCartItemAsync(int userId, int productId, int quantity)
        {
            var cart = await _unitOfWork.Carts.FirstOrDefaultAsync(c => c.UserId == userId);
            if (cart == null) return null;

            var cartItem = await _unitOfWork.CartItems.FirstOrDefaultAsync(ci =>
                ci.CartId == cart.Id && ci.ProductId == productId);

            if (cartItem == null) return null;

            if (quantity <= 0)
            {
                _unitOfWork.CartItems.Remove(cartItem);
            }
            else
            {
                var product = await _unitOfWork.Products.GetByIdAsync(productId);
                if (product == null || product.IsDeleted)
                {
                    throw new InvalidOperationException("Proizvod nije pronađen");
                }

                if (!product.IsAvailable)
                {
                    throw new InvalidOperationException("Proizvod nije dostupan");
                }

                if (quantity > product.StockQuantity)
                {
                    throw new InvalidOperationException($"Nije moguće postaviti količinu na {quantity}. Dostupna količina: {product.StockQuantity}.");
                }

                cartItem.Quantity = quantity;
                _unitOfWork.CartItems.Update(cartItem);
            }

            await _unitOfWork.SaveChangesAsync();
            return await GetCartByUserIdAsync(userId);
        }

        public async Task<bool> RemoveItemFromCartAsync(int userId, int productId)
        {
            var cart = await _unitOfWork.Carts.FirstOrDefaultAsync(c => c.UserId == userId);
            if (cart == null) return false;

            var cartItem = await _unitOfWork.CartItems.FirstOrDefaultAsync(ci =>
                ci.CartId == cart.Id && ci.ProductId == productId);

            if (cartItem == null) return false;

            _unitOfWork.CartItems.Remove(cartItem);
            await _unitOfWork.SaveChangesAsync();
            return true;
        }

        public async Task<bool> ClearCartAsync(int userId)
        {
            var cart = await _unitOfWork.Carts.FirstOrDefaultAsync(c => c.UserId == userId);
            if (cart == null) return false;

            var cartItems = await _unitOfWork.CartItems.FindAsync(ci => ci.CartId == cart.Id);
            _unitOfWork.CartItems.RemoveRange(cartItems);
            await _unitOfWork.SaveChangesAsync();
            return true;
        }

        public async Task<decimal> GetCartTotalAsync(int userId)
        {
            var cart = await GetCartByUserIdAsync(userId);
            return cart?.TotalAmount ?? 0;
        }

        public async Task SynchronizeCartStockAsync(IEnumerable<Product> products)
        {
            var productList = products.ToList();
            if (!productList.Any()) return;

            var productIds = productList.Select(p => p.Id).ToList();
            var cartItems = await _unitOfWork.CartItems.FindAsync(ci => productIds.Contains(ci.ProductId));

            var itemsToUpdate = new List<CartItem>();
            var itemsToRemove = new List<CartItem>();

            foreach (var cartItem in cartItems)
            {
                var product = productList.FirstOrDefault(p => p.Id == cartItem.ProductId);
                if (product != null)
                {
                    if (!product.IsAvailable || product.StockQuantity <= 0)
                    {
                        itemsToRemove.Add(cartItem);
                    }
                    else if (cartItem.Quantity > product.StockQuantity)
                    {
                        cartItem.Quantity = product.StockQuantity;
                        itemsToUpdate.Add(cartItem);
                    }
                }
            }

            if (itemsToRemove.Any())
            {
                _unitOfWork.CartItems.RemoveRange(itemsToRemove);
            }

            if (itemsToUpdate.Any())
            {
                foreach (var item in itemsToUpdate)
                {
                    _unitOfWork.CartItems.Update(item);
                }
            }

            if (itemsToUpdate.Any() || itemsToRemove.Any())
            {
                await _unitOfWork.SaveChangesAsync();
            }
        }
    }
}
