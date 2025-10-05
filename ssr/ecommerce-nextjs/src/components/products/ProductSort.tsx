import Link from 'next/link';
import { ProductSortBy, SortDirection } from '@/types/product';
import { ChevronDown } from 'lucide-react';

interface ProductSortProps {
  sortBy: ProductSortBy;
  sortDirection: SortDirection;
  baseUrl: string;
  currentParams: URLSearchParams;
}

const ProductSort = ({ sortBy, sortDirection, baseUrl, currentParams }: ProductSortProps) => {
  const getSortValue = () => {
    return `${sortBy}-${sortDirection}`;
  };

  const createSortUrl = (value: string) => {
    const [newSortBy, newSortDirection] = value.split('-') as [ProductSortBy, SortDirection];
    
    const newParams = new URLSearchParams(currentParams);
    newParams.set('sortBy', newSortBy);
    newParams.set('sortDirection', newSortDirection);
    newParams.set('page', '1');
    
    return `${baseUrl}?${newParams.toString()}`;
  };

  const sortOptions = [
    { value: 'Name-Ascending', label: 'Naziv A-Z' },
    { value: 'Name-Descending', label: 'Naziv Z-A' },
    { value: 'Price-Ascending', label: 'Cijena rastuća' },
    { value: 'Price-Descending', label: 'Cijena padajuća' },
    { value: 'CreatedAt-Descending', label: 'Najnoviji' },
    { value: 'CreatedAt-Ascending', label: 'Najstariji' },
    { value: 'StockQuantity-Ascending', label: 'Dostupna količina rastuća' },
    { value: 'StockQuantity-Descending', label: 'Dostupna količina padajuća' }
  ];

  const currentValue = getSortValue();

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm font-medium text-gray-700">Sortiraj prema:</span>
      
      <div className="relative">
        <details className="relative">
          <summary className="px-3 py-2 border border-gray-300 rounded-md cursor-default focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white list-none
                              [&::-webkit-details-marker]:hidden flex items-center gap-2">
            {sortOptions.find(opt => opt.value === currentValue)?.label || 'Najnoviji'}
            <ChevronDown className="w-4 h-4" />
          </summary>
          <div className="absolute top-full left-0 mt-1 w-64 bg-white border border-gray-300 rounded-md shadow-lg z-10">
            {sortOptions.map((option) => (
              <Link
                key={option.value}
                href={createSortUrl(option.value)}
                className={`block px-3 py-2 hover:bg-gray-50 ${
                  currentValue === option.value ? 'bg-blue-50 text-blue-600' : ''
                }`}
              >
                {option.label}
              </Link>
            ))}
          </div>
        </details>
      </div>
    </div>
  );
};

export default ProductSort;