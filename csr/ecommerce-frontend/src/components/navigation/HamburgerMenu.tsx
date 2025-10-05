import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ChevronRight, ChevronDown } from 'lucide-react';
import { Category } from '../../types/category';
import { categoryService } from '../../services/categoryService';

interface HamburgerMenuProps {
  isOpen: boolean;
  onToggle: () => void;
}

const HamburgerMenu = ({ isOpen, onToggle }: HamburgerMenuProps) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedCategories, setExpandedCategories] = useState<Set<number>>(new Set());

  useEffect(() => {
    const fetchCategories = async () => {
      setLoading(true);
      const data = await categoryService.getAllCategories();
      setCategories(data);
      setLoading(false);
    };
    fetchCategories();
  }, []);

  const toggleCategory = (categoryId: number) => {
    setExpandedCategories(prev => {
      const newExpanded = new Set(prev);
      if (newExpanded.has(categoryId)) {
        newExpanded.delete(categoryId);
      } else {
        newExpanded.add(categoryId);
      }
      return newExpanded;
    });
  };

  const renderCategory = (category: Category, level: number = 0) => {
    const hasSubCategories = category.subCategories && category.subCategories.length > 0;
    const isExpanded = expandedCategories.has(category.id);
    const paddingLeft = level * 16;

    return (
      <div key={category.id} className="w-full">
        <div className="flex items-center">
          <div 
            className="flex-1 flex items-center justify-between"
            style={{ paddingLeft: `${paddingLeft}px` }}
          >
            <Link
              to={`/${category.slug}`}
              onClick={onToggle}
              className="flex-1 p-3 rounded hover:bg-gray-100 transition-colors"
            >
              <span className={`${level === 0 ? 'font-medium' : 'text-sm'}`}>
                {category.name}
              </span>
            </Link>

            {hasSubCategories && (
              <button
                onClick={() => toggleCategory(category.id)}
                className="p-2 hover:bg-gray-100 rounded transition-colors"
              >
                {isExpanded ? (
                  <ChevronDown className="h-5 w-5 text-gray-600" />
                ) : (
                  <ChevronRight className="h-5 w-5 text-gray-600" />
                )}
              </button>
            )}
          </div>
        </div>

        {hasSubCategories && isExpanded && (
          <div className="mt-1 space-y-1">
            {category.subCategories.map((subCategory) => 
              renderCategory(subCategory, level + 1)
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <button
        onClick={onToggle}
        className="p-2 text-gray-700 hover:text-blue-600 transition-colors"
      >
        <Menu className="h-6 w-6" />
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40"
          onClick={onToggle}
        />
      )}

      <div
        className={`fixed top-0 left-0 h-full w-80 bg-white shadow-lg transform transition-transform duration-300 ease-in-out z-50 overflow-y-auto ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">Kategorije</h2>
            <button 
              onClick={onToggle}
              className="p-2 hover:bg-gray-100 rounded transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {loading ? (
            <div className="text-center py-4">
              Učitavanje kategorija...
            </div>
          ) : (
            <div className="space-y-2">
              <Link
                to="/proizvodi"
                onClick={onToggle}
                className="block w-full text-left p-3 rounded hover:bg-gray-100 font-medium transition-colors"
              >
                Svi proizvodi
              </Link>

              <div className="border-t pt-2">
                {categories
                  .filter(cat => !cat.parentCategoryId)
                  .map((category) => renderCategory(category))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default HamburgerMenu;