'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { USER_TYPE } from '@/utils/constants';
import { UserStatistics } from '@/types/user';

interface UserFilterTabsProps {
  statistics: UserStatistics;
  baseUrl: string;
}

export default function UserFilterTabs({ statistics, baseUrl }: UserFilterTabsProps) {
  const searchParams = useSearchParams();
  const currentFilter = searchParams.get('tip') || 'all';
  
  const createFilterUrl = (filter: string) => {
    const params = new URLSearchParams(searchParams);
    if (filter === 'all') {
      params.delete('tip');
    } else {
      params.set('tip', filter);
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
        Svi ({statistics.totalUsers})
      </Link>
      
      <Link
        href={createFilterUrl(USER_TYPE.REGISTERED)}
        className={tabClass(currentFilter === USER_TYPE.REGISTERED)}
      >
        Registrirani ({statistics.registeredUsers})
      </Link>
      
      <Link
        href={createFilterUrl(USER_TYPE.ADMIN)}
        className={tabClass(currentFilter === USER_TYPE.ADMIN)}
      >
        Administratori ({statistics.adminUsers})
      </Link>
    </div>
  );
}