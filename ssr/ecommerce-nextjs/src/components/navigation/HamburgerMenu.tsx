import Link from 'next/link';
import { Menu, X, ChevronRight, ChevronDown } from 'lucide-react';
import { getCategories } from '@/lib/categories';
import { Category } from '@/types/category';

interface CategoryItemProps {
  category: Category;
  level?: number;
}

function CategoryItem({ category, level = 0 }: CategoryItemProps) {
  const hasSubCategories = category.subCategories && category.subCategories.length > 0;
  const paddingLeft = level * 16;
  const checkboxId = `category-${category.id}`;

  return (
    <div className="w-full">
      {hasSubCategories && (
        <input type="checkbox" id={checkboxId} className="hidden peer" />
      )}
      
      <div className="flex items-center">
        <Link
          href={`/${category.slug}`}
          className="flex-1 p-3 rounded hover:bg-gray-100 transition-colors"
          style={{ paddingLeft: `${paddingLeft}px` }}
        >
          <span className={`${level === 0 ? 'font-medium' : 'text-sm'}`}>
            {category.name}
          </span>
        </Link>

        {hasSubCategories && (
          <label htmlFor={checkboxId} className="p-2 hover:bg-gray-100 rounded transition-colors cursor-pointer">
            <ChevronRight className="h-5 w-5 text-gray-600 peer-checked:hidden" />
            <ChevronDown className="h-5 w-5 text-gray-600 hidden peer-checked:block" />
          </label>
        )}
      </div>

      {hasSubCategories && (
        <div className="hidden peer-checked:block w-full space-y-1 mt-1">
          {category.subCategories.map((subCategory) => (
            <CategoryItem key={subCategory.id} category={subCategory} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export default async function HamburgerMenu() {
  const categories = await getCategories();

  return (
    <>
      <label htmlFor="hamburger-toggle" className="p-2 text-gray-700 hover:text-blue-600 transition-colors cursor-pointer">
        <Menu className="h-6 w-6" />
      </label>

      <input type="checkbox" id="hamburger-toggle" className="hidden peer" />

      <label htmlFor="hamburger-toggle" className="fixed inset-0 bg-black/50 z-40 hidden peer-checked:block cursor-pointer" />

      <div className="fixed top-0 left-0 h-full w-80 bg-white shadow-lg transform transition-transform duration-300 ease-in-out z-50 -translate-x-full peer-checked:translate-x-0 overflow-y-auto">
        <div className="p-4">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">Kategorije</h2>
            <label htmlFor="hamburger-toggle" className="p-2 hover:bg-gray-100 rounded transition-colors cursor-pointer">
              <X className="h-5 w-5" />
            </label>
          </div>

          <div className="space-y-2">
            <Link
              href="/proizvodi"
              className="block w-full text-left p-3 rounded hover:bg-gray-100 font-medium transition-colors"
            >
              Svi proizvodi
            </Link>

            <div className="border-t pt-2">
              {categories
                .filter(cat => !cat.parentCategoryId)
                .map((category) => (
                  <CategoryItem key={category.id} category={category} />
                ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}