import Link from 'next/link';
import { Search, User, ShoppingCart } from 'lucide-react';
import { getUser, isAuthenticated, logout } from '@/lib/auth';
import { getCartCount } from '@/lib/cartActions';
import HamburgerMenu from '../navigation/HamburgerMenu';
import { USER_TYPE } from '@/utils/constants';

export default async function Header() {
  const user = await getUser();
  const isAdmin = user?.userType === USER_TYPE.ADMIN;
  const cartItemsCount = await getCartCount();

  return (
    <header className="bg-white shadow-md sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          <div className="flex items-center space-x-4">
            <HamburgerMenu />
            
            <Link href="/" className="text-2xl font-bold text-blue-600">
              TechStore
            </Link>
          </div>

          <div className="flex-1 max-w-lg mx-8">
            <form action="/proizvodi" method="get" className="relative">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  name="pretraga"
                  placeholder="Pretraži proizvode..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </form>
          </div>

          <div className="flex items-center space-x-4">
            {await isAuthenticated() && user ? (
              <div className="flex items-center space-x-6">
                <div className="relative group">
                  <div className="flex items-center space-x-2 text-gray-700 hover:text-blue-600 cursor-pointer">
                    <User className="h-5 w-5" />
                    <span className="text-sm font-medium">
                      {user.firstName} {user.lastName[0]}.
                    </span>
                  </div>

                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                    {isAdmin && (
                      <Link
                        href="/admin"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        Administratorska ploča
                      </Link>
                    )}
                    <Link
                      href="/profil"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Moj profil
                    </Link>
                    <Link
                      href="/narudzbe"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Moje narudžbe
                    </Link>
                    <form action={logout} className="block">
                      <button
                        type="submit"
                        className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        Odjava
                      </button>
                    </form>
                  </div>
                </div>

                <Link
                  href="/kosarica"
                  className={`flex items-center text-gray-700 hover:text-blue-600 transition-colors ${
                    cartItemsCount > 0 ? 'space-x-4' : 'space-x-2'
                  }`}
                >
                  <div className="relative">
                    <ShoppingCart className="w-5 h-5" />
                    {cartItemsCount > 0 && (
                      <span className="absolute -top-2.5 -right-2.5 w-5 h-5 rounded-full bg-red-600 text-white text-xs flex items-center justify-center">
                        {cartItemsCount > 99 ? '99+' : cartItemsCount}
                      </span>
                    )}
                  </div>
                  <span className="text-sm font-medium">
                    Košarica
                  </span>
                </Link>
              </div>
            ) : (
              <>
                <Link
                  href="/prijava"
                  className="text-gray-700 hover:text-blue-600 text-sm"
                >
                  Prijava
                </Link>
                <Link
                  href="/registracija"
                  className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700"
                >
                  Registracija
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}