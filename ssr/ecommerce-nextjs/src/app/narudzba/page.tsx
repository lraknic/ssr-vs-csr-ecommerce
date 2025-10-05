import Link from 'next/link';
import { redirect } from 'next/navigation';
import { 
  ShoppingCart, MapPin, CreditCard, 
  ArrowLeft, Banknote, Building2, Bitcoin
} from 'lucide-react';
import { requireAuth } from '@/lib/auth';
import { getCart } from '@/lib/cartActions';
import { getUserAddresses, createOrderAction } from '@/lib/orderActions';
import { formatPrice } from '@/utils/helpers';
import AddressCard from '@/components/user/AddressCard';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Završi narudžbu',
  description: 'Unesite podatke za dostavu i završite svoju narudžbu.',
};

export default async function CheckoutPage() {
  await requireAuth();
  const cart = await getCart();
  const addresses = await getUserAddresses();

  if (!cart?.items || cart.items.length === 0) {
    redirect('/kosarica');
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6">
        <Link
          href="/kosarica"
          className="inline-flex items-center text-blue-600 hover:text-blue-800 text-sm"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Povratak na košaricu
        </Link>
      </div>

      <form action={createOrderAction} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="bg-blue-100 p-2 rounded-full">
                  <MapPin className="h-5 w-5 text-blue-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Adresa dostave</h2>
              </div>
              <Link
                href="/narudzba/dodaj-adresu"
                className="inline-block bg-blue-600 rounded-md text-white px-4 py-2 hover:bg-blue-700"
                scroll={false}
              >
                Dodaj adresu
              </Link>
            </div>

            {addresses.length === 0 ? (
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
                    url="narudzba"
                    name="deliveryAddressId"
                    defaultChecked={address.isDefault}
                    required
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
                  <div key={method.id} className="relative">
                    <label
                      htmlFor={`payment-${method.id}`}
                      className="block border border-gray-200 rounded-lg p-4 cursor-pointer transition-colors hover:border-gray-300 has-[:checked]:border-blue-500 has-[:checked]:bg-blue-50"
                    >
                      <div className="flex items-center space-x-3">
                        <input
                          type="radio"
                          id={`payment-${method.id}`}
                          name="paymentMethod"
                          value={method.id}
                          className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                          required
                        />
                        <IconComponent className="w-5 h-5 text-gray-600" />
                        <div className="flex-1">
                          <span className="font-medium text-gray-900">{method.name}</span>
                          <p className="text-sm text-gray-500 mt-1">{method.description}</p>
                        </div>
                      </div>
                    </label>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Napomene (opcionalno)</h2>
            <textarea
              name="notes"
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
              type="submit"
              disabled={addresses.length === 0}
              className="w-full mt-6 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center space-x-2 cursor-pointer transition-colors"
            >
              <span>Završi narudžbu</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}