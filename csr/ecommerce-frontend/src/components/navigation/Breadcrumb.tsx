import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { Category } from '../../types/category';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbProps {
  categoryHierarchy: Category[];
}

const Breadcrumb = ({ categoryHierarchy }: BreadcrumbProps) => {
  const items: BreadcrumbItem[] = [
    { label: 'Početna', href: '/' }
  ];

  const reversedHierarchy = [...categoryHierarchy].reverse();

  for (let i = 0; i < reversedHierarchy.length - 1; i++) {
    const category = reversedHierarchy[i];
    items.push({
      label: category.name,
      href: `/${category.slug}`
    });
  }

  if (reversedHierarchy.length > 0) {
    const currentCategory = reversedHierarchy[reversedHierarchy.length - 1];
    items.push({
      label: currentCategory.name
    });
  }

  return (
    <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-6">
      {items.map((item, index) => (
        <Fragment key={index}>
          {index > 0 && <ChevronRight className="h-4 w-4" />}
          
          {item.href ? (
            <Link to={item.href} className="hover:text-blue-600">
              {item.label}
            </Link>
          ) : (
            <span className="text-gray-900 font-medium">{item.label}</span>
          )}
        </Fragment>
      ))}
    </nav>
  );
};

export default Breadcrumb;