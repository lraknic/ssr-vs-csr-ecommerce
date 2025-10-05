import Link from 'next/link';
import { CheckCircle, Package, Home, User } from 'lucide-react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Narudžba uspješna',
  description: 'Vaša narudžba je uspješno zaprimljena.',
};

export default function OrderSuccessPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-16">
      <div className="text-center">
        <div className="flex justify-center mb-6">
          <div className="bg-green-100 p-4 rounded-full">
            <CheckCircle className="h-16 w-16 text-green-600" />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Narudžba je uspješno poslana!
        </h1>
        
        <p className="text-lg text-gray-600 mb-8">
          Hvala vam na narudžbi.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/narudzbe"
            className="inline-flex items-center justify-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <User className="h-4 w-4" />
            <span>Moje narudžbe</span>
          </Link>
          
          <Link
            href="/proizvodi"
            className="inline-flex items-center justify-center space-x-2 bg-gray-200 text-gray-800 px-6 py-3 rounded-lg hover:bg-gray-300 transition-colors"
          >
            <Package className="h-4 w-4" />
            <span>Nastavi s kupovinom</span>
          </Link>
          
          <Link
            href="/"
            className="inline-flex items-center justify-center space-x-2 bg-gray-200 text-gray-800 px-6 py-3 rounded-lg hover:bg-gray-300 transition-colors"
          >
            <Home className="h-4 w-4" />
            <span>Početna stranica</span>
          </Link>
        </div>
      </div>
    </div>
  );
}