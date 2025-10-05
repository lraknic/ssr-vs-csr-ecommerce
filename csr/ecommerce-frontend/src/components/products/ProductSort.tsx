import { ProductSortBy, SortDirection } from '../../types/product';

interface ProductSortProps {
  sortBy: ProductSortBy;
  sortDirection: SortDirection;
  onSortChange: (sortBy: ProductSortBy, sortDirection: SortDirection) => void;
}

const ProductSort = ({ sortBy, sortDirection, onSortChange }: ProductSortProps) => {
  const getSortValue = () => {
    return `${sortBy}-${sortDirection}`;
  };

  const handleSortChange = (value: string) => {
    const [newSortBy, newSortDirection] = value.split('-') as [ProductSortBy, SortDirection];
    onSortChange(newSortBy, newSortDirection);
  };

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm font-medium text-gray-700">Sortiraj prema:</span>
      
      <select
        value={getSortValue()}
        onChange={(e) => handleSortChange(e.target.value)}
        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value="Name-Ascending">Naziv A-Z</option>
        <option value="Name-Descending">Naziv Z-A</option>
        <option value="Price-Ascending">Cijena rastuća</option>
        <option value="Price-Descending">Cijena padajuća</option>
        <option value="CreatedAt-Descending">Najnoviji</option>
        <option value="CreatedAt-Ascending">Najstariji</option>
        <option value="StockQuantity-Ascending">Dostupna količina rastuća</option>
        <option value="StockQuantity-Descending">Dostupna količina padajuća</option>
      </select>
    </div>
  );
};

export default ProductSort;