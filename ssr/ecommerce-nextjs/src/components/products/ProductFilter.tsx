import { ProductFilter } from '@/types/product';

interface ProductFilterProps {
  filter: ProductFilter;
  brands: string[];
  baseUrl: string;
}

const ProductFilterComponent = ({ filter, brands, baseUrl }: ProductFilterProps) => {
  return (
    <div className="bg-white p-4 rounded-lg border border-gray-200 mb-6">
      <h3 className="text-lg font-semibold mb-4">Filtriraj proizvode</h3>
      
      <form method="GET" action={baseUrl} className="space-y-4">
        <input type="hidden" name="page" value="1" />
        <input type="hidden" name="pageSize" value={filter.pageSize || 12} />
        <input type="hidden" name="sortBy" value={filter.sortBy || 'CreatedAt'} />
        <input type="hidden" name="sortDirection" value={filter.sortDirection || 'Descending'} />
        
        {filter.searchTerm && (
          <input type="hidden" name="pretraga" value={filter.searchTerm} />
        )}
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Cijena (€)
          </label>
          <div className="flex space-x-2">
            <input
              type="number"
              name="minPrice"
              min="0"
              defaultValue={filter.minPrice || ''}
              placeholder="Od"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="number"
              name="maxPrice"
              min="0"
              defaultValue={filter.maxPrice || ''}
              placeholder="Do"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Marka
          </label>
          <select
            name="brand"
            defaultValue={filter.brand || ''}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Sve marke</option>
            {brands.map((brand) => (
              <option key={brand} value={brand}>
                {brand}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Dostupnost
          </label>
          <select
            name="isAvailable"
            defaultValue={filter.isAvailable === undefined ? '' : filter.isAvailable.toString()}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Svi proizvodi</option>
            <option value="true">Dostupno</option>
            <option value="false">Nije dostupno</option>
          </select>
        </div>

        <div className="space-y-2">
          <button
            type="submit"
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Primijeni filtere
          </button>
          
          <a
            href={filter.searchTerm ? `${baseUrl}?pretraga=${encodeURIComponent(filter.searchTerm)}` : baseUrl}
            className="block w-full px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors text-center"
          >
            Poništi filtere
          </a>
        </div>
      </form>
    </div>
  );
};

export default ProductFilterComponent;