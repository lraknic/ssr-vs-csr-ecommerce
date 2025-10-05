'use client';

import { Package, Users, ShoppingCart, FolderTree, Star } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function AdminNavTabs() {
  const pathname = usePathname();
  
  const tabs = [
    {
      id: 'proizvodi',
      label: 'Proizvodi',
      icon: Package,
      href: '/admin/proizvodi'
    },
    {
      id: 'istaknuti-proizvodi',
      label: 'Istaknuti proizvodi',
      icon: Star,
      href: '/admin/istaknuti-proizvodi'
    },
    {
      id: 'kategorije',
      label: 'Kategorije',
      icon: FolderTree,
      href: '/admin/kategorije'
    },
    {
      id: 'narudzbe',
      label: 'Narudžbe',
      icon: ShoppingCart,
      href: '/admin/narudzbe'
    },
    {
      id: 'korisnici',
      label: 'Korisnici',
      icon: Users,
      href: '/admin/korisnici'
    }
  ];

  return (
    <div className="border-b border-gray-200">
      <nav className="flex space-x-8 px-6">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = pathname === tab.href;
          
          return (
            <Link
              key={tab.id}
              href={tab.href}
              className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${
                isActive
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}