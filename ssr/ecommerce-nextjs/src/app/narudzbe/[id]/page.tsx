import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { notFound } from 'next/navigation';
import { requireAuth } from '@/lib/auth';
import { orderService } from '@/services/orderService';
import OrderDetails from '@/components/order/OrderDetails';
import { Metadata } from 'next';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  
  return {
    title: `Narudžba #${id}`,
    description: `Detalji narudžbe broj ${id}. Pregledajte proizvode, status dostave i informacije o plaćanju.`,
  };
}

interface OrderDetailsPageProps {
  params: Promise<{ id: string }>;
}

export default async function OrderDetailsPage({ params }: OrderDetailsPageProps) {
  const user = await requireAuth();
  const { id } = await params;
  
  const orderId = parseInt(id);
  if (isNaN(orderId)) {
    notFound();
  }

  let order;
  try {
    order = await orderService.getOrderById(orderId);
    
    if (!order) {
      notFound();
    }

    if (order.userId !== user.id) {
      notFound();
    }
  } catch (error) {
    console.error('Error loading order:', error);
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6">
        <Link
          href="/narudzbe"
          className="inline-flex items-center text-blue-600 hover:text-blue-800 text-sm"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Povratak na moje narudžbe
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <OrderDetails order={order} />
      </div>
    </div>
  );
}