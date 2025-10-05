import { Fragment } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  baseUrl: string;
  currentParams: URLSearchParams;
  itemType?: string;
}

const Pagination = ({ 
  currentPage, 
  totalPages, 
  totalCount, 
  pageSize, 
  baseUrl, 
  currentParams, 
  itemType = 'stavki' 
}: PaginationProps) => {
  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalCount);

  const createPageUrl = (page: number) => {
    const newParams = new URLSearchParams(currentParams);
    newParams.set('page', page.toString());
    return `${baseUrl}?${newParams.toString()}`;
  };

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisiblePages = 5;
    
    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 5; i++) {
          pages.push(i);
        }
        if (totalPages > 6) {
          pages.push('...');
        }
      } else if (currentPage >= totalPages - 2) {
        if (totalPages > 6) {
          pages.push('...');
        }
        for (let i = totalPages - 4; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push('...');
      }
    }
    
    return pages;
  };

  if (totalPages <= 1) {
    return null;
  }

  return (
    <div className="flex flex-col items-center gap-4 mt-8">
      <div className="text-sm text-gray-600">
        Prikazano {startItem} - {endItem} od {totalCount} {itemType}
      </div>

      <div className="flex items-center gap-2">
        <Link
          href={createPageUrl(1)}
          className={`flex items-center justify-center w-8 h-8 border border-gray-300 rounded-md hover:bg-gray-50 ${
            currentPage === 1 ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''
          }`}
          title="Prva stranica"
        >
          <ChevronsLeft className="h-4 w-4" />
        </Link>

        <Link
          href={createPageUrl(currentPage - 1)}
          className={`flex items-center justify-center w-8 h-8 border border-gray-300 rounded-md hover:bg-gray-50 ${
            currentPage === 1 ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''
          }`}
          title="Prethodna stranica"
        >
          <ChevronLeft className="h-4 w-4" />
        </Link>

        <div className="flex items-center gap-1">
          {getPageNumbers().map((page, index) => (
            <Fragment key={index}>
              {page === '...' ? (
                <span className="px-3 py-2 text-sm text-gray-500">...</span>
              ) : (
                <Link
                  href={createPageUrl(page as number)}
                  className={`w-8 h-8 text-sm border rounded-md flex items-center justify-center ${
                    currentPage === page
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {page}
                </Link>
              )}
            </Fragment>
          ))}
        </div>

        <Link
          href={createPageUrl(currentPage + 1)}
          className={`flex items-center justify-center w-8 h-8 border border-gray-300 rounded-md hover:bg-gray-50 ${
            currentPage === totalPages ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''
          }`}
          title="Sljedeća stranica"
        >
          <ChevronRight className="h-4 w-4" />
        </Link>

        <Link
          href={createPageUrl(totalPages)}
          className={`flex items-center justify-center w-8 h-8 border border-gray-300 rounded-md hover:bg-gray-50 ${
            currentPage === totalPages ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''
          }`}
          title="Zadnja stranica"
        >
          <ChevronsRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
};

export default Pagination;