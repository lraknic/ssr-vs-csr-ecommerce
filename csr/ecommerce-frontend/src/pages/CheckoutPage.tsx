import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ShoppingCart, MapPin, CreditCard, Check, 
  ArrowLeft, Banknote, Building2, Bitcoin
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import AddressCard from '../components/user/AddressCard';
import AddressFormModal from '../components/user/AddressFormModal';
import { UserAddress } from '../types/user';
import { userAddressService } from '../services/userAddressService';
import { orderService } from '../services/orderService';
import { formatPrice } from '../utils/helpers';

const CheckoutPage = () => {
  const { cart, clearCart } = useCart();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [addressesLoading, setAddressesLoading] = useState(true);
  const [showAddressModal, setShowAddressModal] = useState(false);

  useEffect(() => {
    if (!cart?.items || cart.items.length === 0) {
      navigate('/kosarica');
      return;
    }

    loadAddresses();
  }, [cart, navigate]);

  const handleAddAddress = () => {
    setShowAddressModal(true);
  };

  const handleCloseAddressModal = () => {
    setShowAddressModal(false);
  };

  const handleAddressSuccess = async () => {
    await loadAddresses();
  };

  const loadAddresses = async () => {
    setAddressesLoading(true);
    try {
      const userAddresses = await userAddressService.getUserAddresses();
      setAddresses(userAddresses);
      
      const defaultAddress = userAddresses.find(addr => addr.isDefault);
      if (defaultAddress) {
        setSelectedAddressId(defaultAddress.id);
      } else if (userAddresses.length > 0) {
        setSelectedAddressId(userAddresses[0].id);
      }
    } catch (error) {
      console.error('Greška pri učitavanju adresa:', error);
    } finally {
      setAddressesLoading(false);
    }
  };

  const handleSubmitOrder = async () => {
    if (!selectedAddressId || !paymentMethod) {
      alert('Molimo odaberite adresu i način plaćanja');
      return;
    }

    setIsProcessing(true);
    try {
      await orderService.createOrder({
        deliveryAddressId: selectedAddressId,
        paymentMethod: paymentMethod,
        notes: notes || undefined
      });

      navigate('/narudzba-uspjesna');

      await clearCart();
    } catch (error) {
      console.error('Greška pri stvaranju narudžbe:', error);
      alert('Došlo je do greške pri stvaranju narudžbe. Pokušajte ponovo.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!cart?.items || cart.items.length === 0) {
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6">
        <button
          onClick={() => navigate('/kosarica')}
          className="inline-flex items-center text-blue-600 hover:text-blue-800 text-sm"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Povratak na košaricu
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="bg-blue-100 p-2 rounded-full">
                  <MapPin className="h-5 w-5 text-blue-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Adresa dostave</h2>
              </div>
              <button
                onClick={handleAddAddress}
                className="bg-blue-600 text-white rounded-md px-4 py-2 hover:bg-blue-700"
              >
                Dodaj adresu
              </button>
            </div>
            {addressesLoading ? (
              <div className="text-center py-4">Učitavanje adresa...</div>
            ) : addresses.length === 0 ? (
              <div className="text-center py-4">
                <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">Nemate dodanu adresu</p>
              </div>
            ) : (
              <div className="space-y-3">
                {addresses.map((address) => (
                  <AddressCard
                    key={address.id}
                    address={address}
                    mode="selection"
                    isSelected={selectedAddressId === address.id}
                    onSelect={setSelectedAddressId}
                    onError={(message) => {
                      console.error('Address error: ', message);
                      alert(message);
                    }}
                    onAddressUpdated={loadAddresses}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="bg-green-100 p-2 rounded-full">
                <CreditCard className="h-5 w-5 text-green-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Način plaćanja</h2>
            </div>

            <div className="space-y-3">
              {[
                { 
                  id: 'card', 
                  name: 'Kreditna/debitna kartica', 
                  icon: CreditCard,
                  description: 'Plaćanje karticom putem sigurnog sustava'
                },
                { 
                  id: 'paypal', 
                  name: 'PayPal', 
                  icon: CreditCard,
                  description: 'Brzo i sigurno plaćanje preko PayPal-a'
                },
                { 
                  id: 'cash', 
                  name: 'Plaćanje pouzećem', 
                  icon: Banknote,
                  description: 'Platite kada vam stigne paket'
                },
                { 
                  id: 'bank', 
                  name: 'Bankovni transfer', 
                  icon: Building2,
                  description: 'Direktno plaćanje na naš račun'
                },
                { 
                  id: 'crypto', 
                  name: 'Kriptovalute', 
                  icon: Bitcoin,
                  description: 'Bitcoin, Ethereum i druge kriptovalute'
                }
              ].map((method) => {
                const IconComponent = method.icon;
                return (
                  <div
                    key={method.id}
                    className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                      paymentMethod === method.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setPaymentMethod(method.id)}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        paymentMethod === method.id
                          ? 'border-blue-600 bg-blue-600'
                          : 'border-gray-300'
                      }`}>
                        {paymentMethod === method.id && (
                          <Check className="h-2 w-2 text-white" />
                        )}
                      </div>
                      <IconComponent className="w-5 h-5 text-gray-600" />
                      <div className="flex-1">
                        <span className="font-medium text-gray-900">{method.name}</span>
                        <p className="text-sm text-gray-500 mt-1">{method.description}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Napomene (opcionalno)</h2>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Dodatne napomene za dostavu..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
            />
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
            <div className="flex items-center space-x-3 mb-4">
              <div className="bg-purple-100 p-2 rounded-full">
                <ShoppingCart className="h-5 w-5 text-purple-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Pregled narudžbe</h2>
            </div>

            <div className="space-y-3 mb-4">
              {cart.items.map((item) => (
                <div key={item.id} className="flex justify-between items-center">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 line-clamp-2">
                      {item.product.name}
                    </p>
                    <p className="text-sm text-gray-600">
                      {item.quantity} x {formatPrice(item.product.price)}
                    </p>
                  </div>
                  <p className="font-medium text-gray-900 ml-2">
                    {formatPrice(item.totalPrice)}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-400 pt-2 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Proizvodi:</span>
                <span className="text-gray-900">
                  {formatPrice(cart.totalAmount)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Dostava:</span>
                <span className="text-green-600">Besplatna</span>
              </div>
              <div className="border-t border-gray-400 pt-2 flex justify-between font-bold text-lg">
                <span>Ukupno:</span>
                <span className="text-blue-600">
                  {formatPrice(cart.totalAmount)}
                </span>
              </div>
            </div>

            <button
              onClick={handleSubmitOrder}
              disabled={isProcessing || !selectedAddressId || !paymentMethod}
              className="w-full mt-6 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center space-x-2 cursor-pointer"
            >
              {isProcessing ? (
                <span>Obrađujem narudžbu...</span>
              ) : (
                <span>Završi narudžbu</span>
              )}
            </button>
          </div>
        </div>
      </div>

      {showAddressModal && (
        <AddressFormModal
          onClose={handleCloseAddressModal}
          onSuccess={handleAddressSuccess}
        />
      )}
    </div>
  );
};

export default CheckoutPage;