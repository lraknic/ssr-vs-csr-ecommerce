import { ProductFilter } from '../../types/product';

interface ProductFilterProps {
  filter: ProductFilter;
  onFilterChange: (filter: ProductFilter) => void;
  brands: string[];
}

const ProductFilterComponent = ({ filter, onFilterChange, brands }: ProductFilterProps) => {
  const handleChange = (field: keyof ProductFilter, value: any) => {
    onFilterChange({
      ...filter,
      [field]: value
    });
  };

  const handlePriceChange = (type: 'min' | 'max', value: string) => {
    let numValue: number | undefined = undefined;
    
    if (value && value.trim() !== '') {
      const parsedValue = parseFloat(value);
      if (!isNaN(parsedValue) && parsedValue >= 0) {
        numValue = parsedValue > 0 ? parsedValue : undefined;
      }
    }
    
    if (type === 'min') {
      handleChange('minPrice', numValue);
    } else {
      handleChange('maxPrice', numValue);
    }
  };

  const handleInputChange = (type: 'min' | 'max', value: string) => {
    if (value === '') {
      handlePriceChange(type, '');
      return;
    }
    
    const numValue = parseFloat(value);
    if (!isNaN(numValue) && numValue >= 0) {
      handlePriceChange(type, value);
    }
  };

  return (
    <div className="bg-white p-4 rounded-lg border border-gray-200 mb-6">
      <h3 className="text-lg font-semibold mb-4">Filtriraj proizvode</h3>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Cijena (€)
          </label>
          <div className="flex space-x-2">
            <input
              type="number"
              min="0"
              value={filter.minPrice ? filter.minPrice.toString() : ''}
              onChange={(e) => handleInputChange('min', e.target.value)}
              placeholder="Od"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="number"
              min="0"
              value={filter.maxPrice ? filter.maxPrice.toString() : ''}
              onChange={(e) => handleInputChange('max', e.target.value)}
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
            value={filter.brand || ''}
            onChange={(e) => handleChange('brand', e.target.value || undefined)}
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
            value={filter.isAvailable === undefined ? '' : filter.isAvailable.toString()}
            onChange={(e) => {
              const value = e.target.value;
              handleChange('isAvailable', value === '' ? undefined : value === 'true');
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Svi proizvodi</option>
            <option value="true">Dostupno</option>
            <option value="false">Nije dostupno</option>
          </select>
        </div>

        <button
          onClick={() => onFilterChange({
            categoryId: filter.categoryId,
            sortBy: filter.sortBy,
            sortDirection: filter.sortDirection,
            page: 1,
            pageSize: 12
          })}
          className="w-full px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors"
        >
          Poništi filtere
        </button>
      </div>
    </div>
  );
};

export default ProductFilterComponent;