import Link from 'next/link';
import { Package } from 'lucide-react';
import { requireAuth } from '@/lib/auth';
import { orderService } from '@/services/orderService';
import { Order } from '@/types/order';
import OrderCard from '@/components/order/OrderCard';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Moje narudžbe',
  description: 'Pregledajte povijest svojih narudžbi i pratite status dostave.',
};

export default async function OrdersPage() {
  await requireAuth();

  let orders: Order[] = [];
  let error = '';

  try {
    orders = await orderService.getUserOrders();
  } catch (err) {
    error = 'Greška pri učitavanju narudžbi';
    console.error('User orders page error:', err);
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="text-center text-red-600">{error}</div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow-md">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-100 p-2 rounded-full">
              <Package className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Moje narudžbe</h1>
              <p className="text-sm text-gray-600">
                Pregled svih narudžbi
              </p>
            </div>
          </div>
        </div>

        <div className="p-6">
          {orders.length === 0 ? (
            <div className="text-center py-12">
              <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-6">
                Nemate narudžbe
              </h2>
              <Link
                href="/proizvodi"
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Pregledaj proizvode
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <OrderCard key={order.id} order={order} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}