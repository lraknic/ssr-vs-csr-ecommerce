import { useLocation, Link, Navigate } from 'react-router-dom';
import { Package, Star, Users, ShoppingCart, FolderTree } from 'lucide-react';
import ProductManagement from '../../components/admin/ProductManagement';
import FeaturedProductManagement from '../../components/admin/FeaturedProductManagement';
import CategoryManagement from '../../components/admin/CategoryManagement';
import OrderManagement from '../../components/admin/OrderManagement';
import UserManagement from '../../components/admin/UserManagement';

const AdminDashboard = () => {
  const location = useLocation();
  
  const getActiveTab = () => {
    const path = location.pathname;
    if (path === '/admin' || path === '/admin/proizvodi') return 'proizvodi';
    if (path === '/admin/istaknuti-proizvodi') return 'istaknuti-proizvodi';
    if (path === '/admin/kategorije') return 'kategorije';
    if (path === '/admin/narudzbe') return 'narudzbe';
    if (path === '/admin/korisnici') return 'korisnici';
    return 'proizvodi';
  };

  const activeTab = getActiveTab();

  if (location.pathname === '/admin') {
    return <Navigate to="/admin/proizvodi" replace />;
  }

  const tabs = [
    {
      id: 'proizvodi',
      label: 'Proizvodi',
      icon: Package,
      path: '/admin/proizvodi'
    },
    {
      id: 'istaknuti-proizvodi',
      label: 'Istaknuti proizvodi',
      icon: Star,
      path: '/admin/istaknuti-proizvodi'
    },
    {
      id: 'kategorije',
      label: 'Kategorije',
      icon: FolderTree,
      path: '/admin/kategorije'
    },
    {
      id: 'narudzbe',
      label: 'Narudžbe',
      icon: ShoppingCart,
      path: '/admin/narudzbe'
    },
    {
      id: 'korisnici',
      label: 'Korisnici',
      icon: Users,
      path: '/admin/korisnici'
    }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'proizvodi':
        return <ProductManagement />;
      case 'istaknuti-proizvodi':
        return <FeaturedProductManagement />;
      case 'kategorije':
        return <CategoryManagement />;
      case 'narudzbe':
        return <OrderManagement />;
      case 'korisnici':
        return <UserManagement />;
      default:
        return <ProductManagement />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Administratorska ploča</h1>
        <p className="text-gray-600 mt-2">Upravljanje trgovinom</p>
      </div>

      <div className="bg-white rounded-lg shadow-md">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              
              return (
                <Link
                  key={tab.id}
                  to={tab.path}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${
                    isActive
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{tab.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="bg-white">
          {renderTabContent()}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;