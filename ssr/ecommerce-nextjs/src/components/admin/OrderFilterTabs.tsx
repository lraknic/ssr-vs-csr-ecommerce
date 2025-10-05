'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ORDER_STATUS } from '@/utils/constants';
import { OrderStatistics } from '@/types/order';

interface OrderFilterTabsProps {
  statistics: OrderStatistics;
  baseUrl: string;
}

export default function OrderFilterTabs({ statistics, baseUrl }: OrderFilterTabsProps) {
  const searchParams = useSearchParams();
  const currentFilter = searchParams.get('status') || 'all';
  
  const createFilterUrl = (filter: string) => {
    const params = new URLSearchParams(searchParams);
    if (filter === 'all') {
      params.delete('status');
    } else {
      params.set('status', filter);
    }
    params.delete('page');
    return `${baseUrl}?${params.toString()}`;
  };

  const tabClass = (isActive: boolean) => 
    `px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-blue-600 text-white'
        : 'bg-white text-gray-700 hover:bg-gray-100'
    }`;

  return (
    <div className="flex flex-wrap gap-2 mb-6">
      <Link
        href={createFilterUrl('all')}
        className={tabClass(currentFilter === 'all')}
      >
        Sve ({statistics.totalOrders})
      </Link>
      
      <Link
        href={createFilterUrl(ORDER_STATUS.PENDING)}
        className={tabClass(currentFilter === ORDER_STATUS.PENDING)}
      >
        Na čekanju ({statistics.statusCounts.Pending || 0})
      </Link>
      
      <Link
        href={createFilterUrl(ORDER_STATUS.CONFIRMED)}
        className={tabClass(currentFilter === ORDER_STATUS.CONFIRMED)}
      >
        Potvrđene ({statistics.statusCounts.Confirmed || 0})
      </Link>
      
      <Link
        href={createFilterUrl(ORDER_STATUS.SHIPPED)}
        className={tabClass(currentFilter === ORDER_STATUS.SHIPPED)}
      >
        Poslane ({statistics.statusCounts.Shipped || 0})
      </Link>
      
      <Link
        href={createFilterUrl(ORDER_STATUS.DELIVERED)}
        className={tabClass(currentFilter === ORDER_STATUS.DELIVERED)}
      >
        Dostavljene ({statistics.statusCounts.Delivered || 0})
      </Link>
      
      <Link
        href={createFilterUrl(ORDER_STATUS.CANCELLED)}
        className={tabClass(currentFilter === ORDER_STATUS.CANCELLED)}
      >
        Otkazane ({statistics.statusCounts.Cancelled || 0})
      </Link>
    </div>
  );
}