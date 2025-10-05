import { requireAdmin } from '@/lib/auth';
import { notFound } from 'next/navigation';
import { orderService } from '@/services/orderService';
import OrderDetails from '@/components/order/OrderDetails';

interface OrderModalPageProps {
  params: Promise<{ id: string }>;
}

export default async function OrderModalPage({ params }: OrderModalPageProps) {
  await requireAdmin();
  
  const { id } = await params;
  const orderId = parseInt(id);

  if (isNaN(orderId)) {
    notFound();
  }

  let order = null;
  let error = '';

  try {
    order = await orderService.getOrderByIdForAdmin(orderId);
  } catch (err) {
    error = 'Greška pri učitavanju narudžbe';
    console.error('Order modal error:', err);
  }

  if (!order && !error) {
    notFound();
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        <div className="p-6 overflow-y-auto max-h-[90vh]">
          {error ? (
            <div className="text-center text-red-600 py-8">
              <p>{error}</p>
            </div>
          ) : order ? (
            <OrderDetails 
              order={order} 
              showUserInfo={true} 
              isModal={true}
            />
          ) : (
            <div className="text-center py-8">
              <p>Učitavanje...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}