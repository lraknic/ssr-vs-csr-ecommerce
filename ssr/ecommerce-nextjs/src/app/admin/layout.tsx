import { ReactNode } from 'react';
import { requireAdmin } from '@/lib/auth';
import AdminNavTabs from '@/components/admin/AdminNavTabs';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Administratorska ploča',
  description: 'Upravljajte TechStore trgovinom - proizvodi, kategorije, narudžbe i korisnici.',
};

interface AdminLayoutProps {
  children: ReactNode;
}

export default async function AdminLayout({ children }: AdminLayoutProps) {
  await requireAdmin();

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Administratorska ploča</h1>
        <p className="text-gray-600 mt-2">Upravljanje trgovinom</p>
      </div>

      <div className="bg-white rounded-lg shadow-md">
        <AdminNavTabs />
        
        <div className="bg-white">
          {children}
        </div>
      </div>
    </div>
  );
}