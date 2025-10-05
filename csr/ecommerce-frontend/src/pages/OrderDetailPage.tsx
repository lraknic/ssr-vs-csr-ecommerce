import { useState, useEffect } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Order } from '../types/order';
import { orderService } from '../services/orderService';
import { useAuth } from '../context/AuthContext';
import OrderDetails from '../components/order/OrderDetails';

const OrderDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const fetchOrder = async () => {
      if (!id || !user) return;

      const orderId = parseInt(id);
      if (isNaN(orderId)) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError('');

      try {
        const orderData = await orderService.getOrderById(orderId);
        
        if (!orderData) {
          setNotFound(true);
        } else if (orderData.userId !== user.id) {
          setNotFound(true);
        } else {
          setOrder(orderData);
        }
      } catch (err: any) {
        console.error('Error loading order:', err);
        if (err.response?.status === 404) {
          setNotFound(true);
        } else {
          setError('Greška pri učitavanju narudžbe');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id, user]);

  if (notFound) {
    return <Navigate to="/404" replace />;
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center">Učitavanje narudžbe...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center text-red-600">{error}</div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center">Narudžba nije pronađena</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6">
        <Link
          to="/narudzbe"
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
};

export default OrderDetailPage;