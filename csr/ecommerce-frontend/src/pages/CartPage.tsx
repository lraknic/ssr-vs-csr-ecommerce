import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Trash2, ArrowLeft } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/helpers';

const CartPage = () => {
  const {
    cart,
    cartItemsCount,
    isLoading,
    updateCartItem,
    removeItemFromCart,
    clearCart,
    getCart
  } = useCart();

  useEffect(() => {
    getCart();
  }, []);

  const handleQuantityChange = async (productId: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      await removeItemFromCart(productId);
    } else {
      await updateCartItem(productId, newQuantity);
    }
  };

  const handleRemoveItem = async (productId: number) => {
    await removeItemFromCart(productId);
  };

  const handleClearCart = async () => {
    if (window.confirm('Jeste li sigurni da želite ukloniti sve proizvode iz košarice?')) {
      await clearCart();
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center">Učitavanje košarice...</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6">
        <Link
          to="/proizvodi"
          className="inline-flex items-center text-blue-600 hover:text-blue-800 text-sm"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Nastavi s kupovinom
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow-md">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-100 p-2 rounded-full">
                <ShoppingCart className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Moja košarica</h1>
                <p className="text-sm text-gray-600">
                  {cartItemsCount} {cartItemsCount === 1 ? 'proizvod' : 'proizvoda'}
                </p>
              </div>
            </div>
            
            {cart?.items && cart.items.length > 0 && (
              <button
                onClick={handleClearCart}
                className="flex items-center space-x-2 px-4 py-2 text-red-600 hover:text-red-800 transition-colors cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
                <span>Očisti košaricu</span>
              </button>
            )}
          </div>
        </div>

        <div className="p-6">
          {!cart?.items || cart.items.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingCart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Vaša košarica je prazna
              </h2>
              <p className="text-gray-600 mb-6">
                Dodajte proizvode u košaricu za nastavak kupovine
              </p>
              <Link
                to="/proizvodi"
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Pregledaj proizvode
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.items.map((item, index) => (
                
                <div
                  key={item.id}
                  className={`flex items-center space-x-4 py-4 ${
                    index !== cart.items.length - 1 ? 'border-b border-gray-100' : ''
                  }`}
                >
                  <Link
                    to={`/${item.product.categorySlug}/${item.product.slug}`}
                    className="flex items-center space-x-4 flex-1"
                  >
                    <div className={`w-16 h-16 rounded-lg flex items-center justify-center ${
                      item.product.primaryImageUrl ? 'bg-white' : 'bg-gray-200'
                    }`}>
                      {item.product.primaryImageUrl ? (
                        <img
                          src={item.product.primaryImageUrl}
                          alt={item.product.name}
                          className="w-full h-full object-contain rounded-lg"
                        />
                      ) : (
                        <span className="text-gray-500 text-xs">Nema slike</span>
                      )}
                    </div>

                    <h3 className="font-medium text-gray-900 mb-2 hover:text-blue-600 line-clamp-2">{item.product.name}</h3>
                  </Link>

                  <div className="flex items-center border border-gray-300 rounded">
                    <button
                      onClick={() => handleQuantityChange(item.product.id, item.quantity - 1)}
                      className="px-3 py-1 hover:bg-gray-100"
                    >
                      -
                    </button>
                    <span className="px-4 py-1 border-x border-gray-300">{item.quantity}</span>
                    <button
                      onClick={() => handleQuantityChange(item.product.id, Math.min(item.product.stockQuantity, item.quantity + 1))}
                      className="px-3 py-1 hover:bg-gray-100"
                    >
                      +
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="font-bold text-lg">
                      {formatPrice(item.totalPrice)}
                    </p>
                  </div>

                  <button
                    onClick={() => handleRemoveItem(item.product.id)}
                    className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}

              <div className="border-t border-gray-200 pt-6">
                <div className="flex justify-between items-center mb-6">
                  <span className="text-xl font-bold text-gray-900">Ukupno:</span>
                  <span className="text-2xl font-bold text-blue-600">
                    {formatPrice(cart.totalAmount)}
                  </span>
                </div>

                <div className="flex space-x-4">
                  <Link
                    to="/proizvodi"
                    className="flex-1 bg-gray-200 text-gray-800 py-3 px-6 rounded-lg text-center hover:bg-gray-300 transition-colors"
                  >
                    Nastavi s kupovinom
                  </Link>
                   <Link
                    to="/narudzba"
                    className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors text-center"
                  >
                    Završi narudžbu
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CartPage;