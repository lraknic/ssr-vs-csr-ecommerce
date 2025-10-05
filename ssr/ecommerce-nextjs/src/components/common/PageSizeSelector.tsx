import Link from 'next/link';
import { ChevronDown } from 'lucide-react';

interface PageSizeSelectorProps {
  pageSize: number;
  baseUrl: string;
  currentParams: URLSearchParams;
}

const PageSizeSelector = ({ pageSize, baseUrl, currentParams }: PageSizeSelectorProps) => {
  const pageSizeOptions = [4, 12, 24, 48, 96];

  const createPageSizeUrl = (newPageSize: number) => {
    const newParams = new URLSearchParams(currentParams);
    newParams.set('pageSize', newPageSize.toString());
    newParams.set('page', '1');
    
    return `${baseUrl}?${newParams.toString()}`;
  };

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm font-medium text-gray-700">Prikaži:</span>
      
      <div className="relative">
        <details className="relative">
          <summary className="px-3 py-2 border border-gray-300 rounded-md cursor-default focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white list-none
                              [&::-webkit-details-marker]:hidden flex items-center gap-2">
            {pageSize}
            <ChevronDown className="w-4 h-4" />
          </summary>
          <div className="absolute top-full left-0 mt-1 bg-white border border-gray-300 rounded-md shadow-lg z-10">
            {pageSizeOptions.map((size) => (
              <Link
                key={size}
                href={createPageSizeUrl(size)}
                className={`block px-3 py-2 hover:bg-gray-50 whitespace-nowrap ${
                  pageSize === size ? 'bg-blue-50 text-blue-600' : ''
                }`}
              >
                {size}
              </Link>
            ))}
          </div>
        </details>
      </div>
      
      <span className="text-sm font-medium text-gray-700">po stranici</span>
    </div>
  );
};

export default PageSizeSelector;