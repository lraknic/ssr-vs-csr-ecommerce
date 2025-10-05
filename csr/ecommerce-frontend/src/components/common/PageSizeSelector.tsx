interface PageSizeSelectorProps {
  pageSize: number;
  onPageSizeChange: (pageSize: number) => void;
}

const PageSizeSelector = ({ pageSize, onPageSizeChange }: PageSizeSelectorProps) => {
  const pageSizeOptions = [4, 12, 24, 48, 96];

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm font-medium text-gray-700">Prikaži:</span>
      <select
        value={pageSize}
        onChange={(e) => onPageSizeChange(Number(e.target.value))}
        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        {pageSizeOptions.map((size) => (
          <option key={size} value={size}>
            {size}
          </option>
        ))}
      </select>
      <span className="text-sm font-medium text-gray-700">po stranici</span>
    </div>
  );
};

export default PageSizeSelector;